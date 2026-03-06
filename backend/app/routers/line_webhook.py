import hashlib
import hmac
import base64
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.orm import Session
import httpx

from ..database import get_db
from ..models import (
    Member, ChatMessage, TrainerSettings,
    Reservation, ReservationConversationState, TrainerSchedule,
)
from ..config import LINE_CHANNEL_SECRET, LINE_CHANNEL_ACCESS_TOKEN

from datetime import timedelta

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/line", tags=["line"])

LINE_API_BASE = "https://api.line.me/v2/bot"


def _verify_signature(body: bytes, signature: str) -> bool:
    if not LINE_CHANNEL_SECRET:
        logger.warning("LINE_CHANNEL_SECRET not set, skipping signature verification")
        return True
    hash_ = hmac.new(
        LINE_CHANNEL_SECRET.encode("utf-8"), body, hashlib.sha256
    ).digest()
    expected = base64.b64encode(hash_).decode("utf-8")
    return hmac.compare_digest(expected, signature)


def _get_default_trainer(db: Session) -> TrainerSettings | None:
    return db.query(TrainerSettings).first()


def _get_or_create_member(
    db: Session, line_user_id: str, display_name: str = "", avatar_url: str = ""
) -> Member:
    member = db.query(Member).filter(Member.line_user_id == line_user_id).first()
    if member:
        return member

    trainer = _get_default_trainer(db)
    trainer_id = trainer.id if trainer else 1

    member = Member(
        trainer_id=trainer_id,
        name=display_name or "LINE ユーザー",
        line_user_id=line_user_id,
        avatar_url=avatar_url,
        is_active=1,
    )
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


async def _get_line_profile(user_id: str) -> dict:
    if not LINE_CHANNEL_ACCESS_TOKEN:
        return {}
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{LINE_API_BASE}/profile/{user_id}",
            headers={"Authorization": f"Bearer {LINE_CHANNEL_ACCESS_TOKEN}"},
        )
        if resp.status_code == 200:
            return resp.json()
    return {}


JST = timezone(timedelta(hours=9))
DAY_NAMES_JA = ["月", "火", "水", "木", "金", "土", "日"]


def _get_conv_state(db: Session, line_user_id: str) -> ReservationConversationState:
    state = (
        db.query(ReservationConversationState)
        .filter(ReservationConversationState.line_user_id == line_user_id)
        .first()
    )
    if not state:
        state = ReservationConversationState(
            line_user_id=line_user_id,
            step="idle",
        )
        db.add(state)
        db.commit()
        db.refresh(state)
    return state


def _reset_conv_state(db: Session, state: ReservationConversationState):
    state.step = "idle"
    state.selected_date = None
    state.updated_at = datetime.now(timezone.utc)
    db.commit()


async def _reply_line(reply_token: str, messages: list):
    if not LINE_CHANNEL_ACCESS_TOKEN:
        logger.warning("No LINE_CHANNEL_ACCESS_TOKEN, skipping reply")
        return
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{LINE_API_BASE}/message/reply",
            headers={
                "Authorization": f"Bearer {LINE_CHANNEL_ACCESS_TOKEN}",
                "Content-Type": "application/json",
            },
            json={"replyToken": reply_token, "messages": messages},
        )
        if resp.status_code != 200:
            logger.error(f"LINE reply failed: {resp.status_code} {resp.text}")


async def _handle_reservation_flow(
    db: Session, user_id: str, text: str, reply_token: str, member: Member
) -> bool:
    """Handle reservation conversation. Returns True if handled (skip normal chat save)."""
    state = _get_conv_state(db, user_id)
    trainer = _get_default_trainer(db)
    if not trainer:
        return False
    trainer_id = trainer.id

    # --- Trigger: 「予約」 ---
    if text == "予約":
        schedules = (
            db.query(TrainerSchedule)
            .filter(TrainerSchedule.trainer_id == trainer_id, TrainerSchedule.is_active == 1)
            .all()
        )
        active_days = {s.day_of_week for s in schedules}
        today = datetime.now(JST).date()
        dates = []
        for i in range(1, 15):
            d = today + timedelta(days=i)
            if d.weekday() in active_days:
                day_name = DAY_NAMES_JA[d.weekday()]
                dates.append({"date": d.isoformat(), "label": f"{d.month}/{d.day}({day_name})"})
            if len(dates) >= 7:
                break

        if not dates:
            await _reply_line(reply_token, [{"type": "text", "text": "現在空きがありません。"}])
            return True

        state.step = "select_date"
        state.updated_at = datetime.now(timezone.utc)
        db.commit()

        quick_reply_items = [
            {
                "type": "action",
                "action": {"type": "message", "label": d["label"], "text": d["label"]},
            }
            for d in dates
        ]
        await _reply_line(reply_token, [
            {
                "type": "text",
                "text": "📅 予約する日付を選択してください",
                "quickReply": {"items": quick_reply_items},
            }
        ])
        return True

    # --- Step: select_date ---
    if state.step == "select_date":
        # Parse "3/7(金)" format
        today = datetime.now(JST).date()
        matched_date = None
        for i in range(1, 15):
            d = today + timedelta(days=i)
            day_name = DAY_NAMES_JA[d.weekday()]
            label = f"{d.month}/{d.day}({day_name})"
            if text == label:
                matched_date = d.isoformat()
                break

        if not matched_date:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "日付が認識できませんでした。もう一度「予約」と送信してください。"}])
            return True

        # Get available slots
        dow = datetime.strptime(matched_date, "%Y-%m-%d").date().weekday()
        schedule = (
            db.query(TrainerSchedule)
            .filter(
                TrainerSchedule.trainer_id == trainer_id,
                TrainerSchedule.day_of_week == dow,
                TrainerSchedule.is_active == 1,
            )
            .first()
        )
        if not schedule:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "その日は営業日ではありません。"}])
            return True

        booked = (
            db.query(Reservation.start_hour)
            .filter(
                Reservation.trainer_id == trainer_id,
                Reservation.date == matched_date,
                Reservation.status == "confirmed",
            )
            .all()
        )
        booked_hours = {b[0] for b in booked}
        slots = [h for h in range(schedule.start_hour, schedule.end_hour) if h not in booked_hours]

        if not slots:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "その日は空きがありません。もう一度「予約」と送信してください。"}])
            return True

        state.step = "select_time"
        state.selected_date = matched_date
        state.updated_at = datetime.now(timezone.utc)
        db.commit()

        quick_reply_items = [
            {
                "type": "action",
                "action": {"type": "message", "label": f"{h}:00", "text": f"{h}:00"},
            }
            for h in slots
        ]
        await _reply_line(reply_token, [
            {
                "type": "text",
                "text": f"⏰ {text} の空き時間を選択してください",
                "quickReply": {"items": quick_reply_items},
            }
        ])
        return True

    # --- Step: select_time ---
    if state.step == "select_time" and state.selected_date:
        try:
            hour = int(text.replace(":00", ""))
        except ValueError:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "時間が認識できませんでした。もう一度「予約」と送信してください。"}])
            return True

        # Double-check availability
        existing = (
            db.query(Reservation)
            .filter(
                Reservation.trainer_id == trainer_id,
                Reservation.date == state.selected_date,
                Reservation.start_hour == hour,
                Reservation.status == "confirmed",
            )
            .first()
        )
        if existing:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "申し訳ありません、その枠は埋まってしまいました。もう一度「予約」と送信してください。"}])
            return True

        reservation = Reservation(
            trainer_id=trainer_id,
            member_id=member.id,
            date=state.selected_date,
            start_hour=hour,
            status="confirmed",
        )
        db.add(reservation)

        d = datetime.strptime(state.selected_date, "%Y-%m-%d").date()
        day_name = DAY_NAMES_JA[d.weekday()]
        confirm_text = f"✅ 予約が確定しました！\n\n📅 {d.month}/{d.day}({day_name}) {hour}:00〜{hour+1}:00\n\nお待ちしております！"

        _reset_conv_state(db, state)
        await _reply_line(reply_token, [{"type": "text", "text": confirm_text}])
        return True

    # --- Trigger: 「予約確認」 ---
    if text == "予約確認":
        today = datetime.now(JST).date().isoformat()
        upcoming = (
            db.query(Reservation)
            .filter(
                Reservation.member_id == member.id,
                Reservation.date >= today,
                Reservation.status == "confirmed",
            )
            .order_by(Reservation.date, Reservation.start_hour)
            .all()
        )
        if not upcoming:
            await _reply_line(reply_token, [{"type": "text", "text": "現在予約はありません。"}])
            return True

        lines = ["📋 今後の予約一覧\n"]
        for r in upcoming:
            d = datetime.strptime(r.date, "%Y-%m-%d").date()
            day_name = DAY_NAMES_JA[d.weekday()]
            lines.append(f"・{d.month}/{d.day}({day_name}) {r.start_hour}:00〜{r.start_hour+1}:00")
        await _reply_line(reply_token, [{"type": "text", "text": "\n".join(lines)}])
        return True

    # --- Trigger: 「予約キャンセル」 ---
    if text == "予約キャンセル":
        today = datetime.now(JST).date().isoformat()
        upcoming = (
            db.query(Reservation)
            .filter(
                Reservation.member_id == member.id,
                Reservation.date >= today,
                Reservation.status == "confirmed",
            )
            .order_by(Reservation.date, Reservation.start_hour)
            .all()
        )
        if not upcoming:
            await _reply_line(reply_token, [{"type": "text", "text": "キャンセルできる予約はありません。"}])
            return True

        state.step = "cancel_select"
        state.updated_at = datetime.now(timezone.utc)
        db.commit()

        quick_reply_items = []
        for r in upcoming:
            d = datetime.strptime(r.date, "%Y-%m-%d").date()
            day_name = DAY_NAMES_JA[d.weekday()]
            label = f"{d.month}/{d.day}({day_name}){r.start_hour}:00"
            quick_reply_items.append(
                {
                    "type": "action",
                    "action": {"type": "message", "label": label, "text": f"cancel:{r.id}"},
                }
            )
        await _reply_line(reply_token, [
            {
                "type": "text",
                "text": "❌ キャンセルする予約を選択してください",
                "quickReply": {"items": quick_reply_items},
            }
        ])
        return True

    # --- Step: cancel_select ---
    if state.step == "cancel_select" and text.startswith("cancel:"):
        try:
            res_id = int(text.split(":")[1])
        except (ValueError, IndexError):
            _reset_conv_state(db, state)
            return True

        reservation = (
            db.query(Reservation)
            .filter(Reservation.id == res_id, Reservation.member_id == member.id)
            .first()
        )
        if reservation and reservation.status == "confirmed":
            reservation.status = "cancelled"
            d = datetime.strptime(reservation.date, "%Y-%m-%d").date()
            day_name = DAY_NAMES_JA[d.weekday()]
            cancel_text = f"🔄 予約をキャンセルしました\n\n📅 {d.month}/{d.day}({day_name}) {reservation.start_hour}:00〜{reservation.start_hour+1}:00"
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": cancel_text}])
        else:
            _reset_conv_state(db, state)
            await _reply_line(reply_token, [{"type": "text", "text": "予約が見つかりませんでした。"}])
        return True

    # Not a reservation-related message
    return False


@router.post("/webhook")
async def line_webhook(request: Request, db: Session = Depends(get_db)):
    body = await request.body()
    signature = request.headers.get("X-Line-Signature", "")

    if not _verify_signature(body, signature):
        raise HTTPException(status_code=403, detail="Invalid signature")

    try:
        payload = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    events = payload.get("events", [])

    for event in events:
        event_type = event.get("type")
        source = event.get("source", {})
        user_id = source.get("userId", "")

        if not user_id:
            continue

        if event_type == "follow":
            profile = await _get_line_profile(user_id)
            _get_or_create_member(
                db,
                line_user_id=user_id,
                display_name=profile.get("displayName", ""),
                avatar_url=profile.get("pictureUrl", ""),
            )

        elif event_type == "unfollow":
            member = db.query(Member).filter(Member.line_user_id == user_id).first()
            if member:
                member.is_active = 0
                db.commit()

        elif event_type == "message":
            msg = event.get("message", {})
            msg_type = msg.get("type", "text")
            reply_token = event.get("replyToken", "")

            profile = await _get_line_profile(user_id)
            member = _get_or_create_member(
                db,
                line_user_id=user_id,
                display_name=profile.get("displayName", ""),
                avatar_url=profile.get("pictureUrl", ""),
            )

            if member.avatar_url != profile.get("pictureUrl", "") and profile.get("pictureUrl"):
                member.avatar_url = profile["pictureUrl"]
            if member.name == "LINE ユーザー" and profile.get("displayName"):
                member.name = profile["displayName"]

            # Handle reservation flow first
            if msg_type == "text":
                text_content = msg.get("text", "").strip()
                handled = await _handle_reservation_flow(
                    db, user_id, text_content, reply_token, member
                )
                if handled:
                    continue

            content = ""
            if msg_type == "text":
                content = msg.get("text", "")
            elif msg_type == "image":
                content = f"[画像] message_id={msg.get('id', '')}"
            else:
                content = f"[{msg_type}]"

            now = datetime.now(timezone.utc)
            chat_msg = ChatMessage(
                member_id=member.id,
                sender="member",
                message_type=msg_type if msg_type in ("text", "image") else "text",
                content=content,
                line_message_id=msg.get("id"),
                timestamp=now,
                created_at=now,
            )
            db.add(chat_msg)
            db.commit()

    return {"status": "ok"}
