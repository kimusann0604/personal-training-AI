import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from pydantic import BaseModel
from typing import Optional
import httpx

from ..database import get_db
from ..models import Member, ChatMessage
from ..config import LINE_CHANNEL_ACCESS_TOKEN

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["chat"])

LINE_API_BASE = "https://api.line.me/v2/bot"


class SendMessageRequest(BaseModel):
    content: str
    message_type: Optional[str] = "text"


class MemberResponse(BaseModel):
    id: int
    trainer_id: int
    name: str
    line_user_id: str
    goal_type: str
    avatar_url: str
    is_active: bool
    last_message: Optional[str] = None
    last_message_at: Optional[str] = None

    class Config:
        from_attributes = True


class ChatMessageResponse(BaseModel):
    id: int
    member_id: int
    sender: str
    message_type: str
    content: str
    line_message_id: Optional[str] = None
    timestamp: str

    class Config:
        from_attributes = True


@router.get("/trainer/{trainer_id}/members")
def get_members(trainer_id: int, db: Session = Depends(get_db)):
    members = (
        db.query(Member)
        .filter(Member.trainer_id == trainer_id, Member.is_active == 1)
        .all()
    )

    result = []
    for m in members:
        last_msg = (
            db.query(ChatMessage)
            .filter(ChatMessage.member_id == m.id)
            .order_by(desc(ChatMessage.timestamp))
            .first()
        )
        result.append(
            {
                "id": m.id,
                "trainer_id": m.trainer_id,
                "name": m.name,
                "line_user_id": m.line_user_id,
                "goal_type": m.goal_type or "",
                "avatar_url": m.avatar_url or "",
                "is_active": bool(m.is_active),
                "last_message": last_msg.content if last_msg else None,
                "last_message_at": last_msg.timestamp.isoformat() if last_msg else None,
            }
        )

    result.sort(key=lambda x: x["last_message_at"] or "", reverse=True)
    return result


@router.get("/chats/{member_id}")
def get_chat_history(
    member_id: int, limit: int = 50, offset: int = 0, db: Session = Depends(get_db)
):
    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.member_id == member_id)
        .order_by(ChatMessage.timestamp)
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "member": {
            "id": member.id,
            "name": member.name,
            "avatar_url": member.avatar_url or "",
            "goal_type": member.goal_type or "",
        },
        "messages": [
            {
                "id": msg.id,
                "member_id": msg.member_id,
                "sender": msg.sender,
                "message_type": msg.message_type,
                "content": msg.content,
                "line_message_id": msg.line_message_id,
                "timestamp": msg.timestamp.isoformat(),
            }
            for msg in messages
        ],
    }


@router.post("/chats/{member_id}/send")
async def send_message(
    member_id: int, body: SendMessageRequest, db: Session = Depends(get_db)
):
    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    now = datetime.now(timezone.utc)
    chat_msg = ChatMessage(
        member_id=member.id,
        sender="trainer",
        message_type=body.message_type or "text",
        content=body.content,
        timestamp=now,
        created_at=now,
    )
    db.add(chat_msg)
    db.commit()
    db.refresh(chat_msg)

    line_sent = False
    if LINE_CHANNEL_ACCESS_TOKEN and member.line_user_id:
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    f"{LINE_API_BASE}/message/push",
                    headers={
                        "Authorization": f"Bearer {LINE_CHANNEL_ACCESS_TOKEN}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "to": member.line_user_id,
                        "messages": [{"type": "text", "text": body.content}],
                    },
                )
                line_sent = resp.status_code == 200
                if not line_sent:
                    logger.error(f"LINE push failed: {resp.status_code} {resp.text}")
        except Exception as e:
            logger.error(f"LINE push error: {e}")

    return {
        "id": chat_msg.id,
        "member_id": chat_msg.member_id,
        "sender": chat_msg.sender,
        "message_type": chat_msg.message_type,
        "content": chat_msg.content,
        "timestamp": chat_msg.timestamp.isoformat(),
        "line_sent": line_sent,
    }
