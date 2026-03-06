from datetime import datetime, timezone, timedelta
from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from ..database import get_db
from ..models import TrainerSchedule, Reservation, Member

router = APIRouter(prefix="/api", tags=["reservation"])

JST = timezone(timedelta(hours=9))

DAY_NAMES_JA = ["月", "火", "水", "木", "金", "土", "日"]


# ---------- Pydantic schemas ----------

class ScheduleDayItem(BaseModel):
    day_of_week: int
    start_hour: int
    end_hour: int
    is_active: bool


class ScheduleUpdateRequest(BaseModel):
    schedules: List[ScheduleDayItem]


class ReservationCreateRequest(BaseModel):
    member_id: int
    date: str
    start_hour: int


class BookRequest(BaseModel):
    trainer_id: int
    member_id: int
    date: str
    start_hour: int


# ---------- Schedule endpoints ----------

@router.get("/trainer/{trainer_id}/schedule")
def get_schedule(trainer_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(TrainerSchedule)
        .filter(TrainerSchedule.trainer_id == trainer_id)
        .order_by(TrainerSchedule.day_of_week)
        .all()
    )
    return [
        {
            "day_of_week": r.day_of_week,
            "start_hour": r.start_hour,
            "end_hour": r.end_hour,
            "is_active": bool(r.is_active),
        }
        for r in rows
    ]


@router.put("/trainer/{trainer_id}/schedule")
def update_schedule(
    trainer_id: int, body: ScheduleUpdateRequest, db: Session = Depends(get_db)
):
    db.query(TrainerSchedule).filter(
        TrainerSchedule.trainer_id == trainer_id
    ).delete()

    for item in body.schedules:
        db.add(
            TrainerSchedule(
                trainer_id=trainer_id,
                day_of_week=item.day_of_week,
                start_hour=item.start_hour,
                end_hour=item.end_hour,
                is_active=1 if item.is_active else 0,
            )
        )
    db.commit()
    return get_schedule(trainer_id, db)


# ---------- Reservation CRUD (trainer) ----------

@router.get("/trainer/{trainer_id}/reservations")
def get_reservations(
    trainer_id: int,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Reservation).filter(Reservation.trainer_id == trainer_id)
    if date_from:
        q = q.filter(Reservation.date >= date_from)
    if date_to:
        q = q.filter(Reservation.date <= date_to)
    q = q.order_by(Reservation.date, Reservation.start_hour)

    results = []
    for r in q.all():
        member = db.query(Member).filter(Member.id == r.member_id).first()
        results.append(
            {
                "id": r.id,
                "trainer_id": r.trainer_id,
                "member_id": r.member_id,
                "member_name": member.name if member else "",
                "date": r.date,
                "start_hour": r.start_hour,
                "status": r.status,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
        )
    return results


@router.post("/trainer/{trainer_id}/reservations")
def create_reservation_manual(
    trainer_id: int, body: ReservationCreateRequest, db: Session = Depends(get_db)
):
    existing = (
        db.query(Reservation)
        .filter(
            Reservation.trainer_id == trainer_id,
            Reservation.date == body.date,
            Reservation.start_hour == body.start_hour,
            Reservation.status == "confirmed",
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Slot already booked")

    reservation = Reservation(
        trainer_id=trainer_id,
        member_id=body.member_id,
        date=body.date,
        start_hour=body.start_hour,
        status="confirmed",
    )
    db.add(reservation)
    db.commit()
    db.refresh(reservation)

    member = db.query(Member).filter(Member.id == reservation.member_id).first()
    return {
        "id": reservation.id,
        "trainer_id": reservation.trainer_id,
        "member_id": reservation.member_id,
        "member_name": member.name if member else "",
        "date": reservation.date,
        "start_hour": reservation.start_hour,
        "status": reservation.status,
        "created_at": reservation.created_at.isoformat() if reservation.created_at else None,
    }


@router.put("/reservations/{reservation_id}/cancel")
def cancel_reservation(reservation_id: int, db: Session = Depends(get_db)):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    reservation.status = "cancelled"
    db.commit()
    return {"id": reservation.id, "status": "cancelled"}


# ---------- Booking endpoints (LINE bot) ----------

@router.get("/reservation/available-dates")
def get_available_dates(trainer_id: int, db: Session = Depends(get_db)):
    schedules = (
        db.query(TrainerSchedule)
        .filter(TrainerSchedule.trainer_id == trainer_id, TrainerSchedule.is_active == 1)
        .all()
    )
    active_days = {s.day_of_week for s in schedules}

    today = datetime.now(JST).date()
    dates = []
    for i in range(1, 15):  # next 14 days
        d = today + timedelta(days=i)
        if d.weekday() in active_days:
            day_name = DAY_NAMES_JA[d.weekday()]
            dates.append(
                {
                    "date": d.isoformat(),
                    "label": f"{d.month}/{d.day}({day_name})",
                }
            )
        if len(dates) >= 7:
            break
    return dates


@router.get("/reservation/available-slots")
def get_available_slots(trainer_id: int, date: str, db: Session = Depends(get_db)):
    try:
        d = datetime.strptime(date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format")

    dow = d.weekday()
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
        return []

    booked = (
        db.query(Reservation.start_hour)
        .filter(
            Reservation.trainer_id == trainer_id,
            Reservation.date == date,
            Reservation.status == "confirmed",
        )
        .all()
    )
    booked_hours = {b[0] for b in booked}

    slots = []
    for h in range(schedule.start_hour, schedule.end_hour):
        if h not in booked_hours:
            slots.append({"hour": h, "label": f"{h}:00"})
    return slots


@router.post("/reservation/book")
def book_reservation(body: BookRequest, db: Session = Depends(get_db)):
    existing = (
        db.query(Reservation)
        .filter(
            Reservation.trainer_id == body.trainer_id,
            Reservation.date == body.date,
            Reservation.start_hour == body.start_hour,
            Reservation.status == "confirmed",
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Slot already booked")

    reservation = Reservation(
        trainer_id=body.trainer_id,
        member_id=body.member_id,
        date=body.date,
        start_hour=body.start_hour,
        status="confirmed",
    )
    db.add(reservation)
    db.commit()
    db.refresh(reservation)
    return {
        "id": reservation.id,
        "date": reservation.date,
        "start_hour": reservation.start_hour,
        "status": reservation.status,
    }


@router.get("/reservation/member/{member_id}/upcoming")
def get_member_upcoming(member_id: int, db: Session = Depends(get_db)):
    today = datetime.now(JST).date().isoformat()
    reservations = (
        db.query(Reservation)
        .filter(
            Reservation.member_id == member_id,
            Reservation.date >= today,
            Reservation.status == "confirmed",
        )
        .order_by(Reservation.date, Reservation.start_hour)
        .all()
    )
    return [
        {
            "id": r.id,
            "date": r.date,
            "start_hour": r.start_hour,
            "status": r.status,
        }
        for r in reservations
    ]


@router.put("/reservation/{reservation_id}/member-cancel")
def member_cancel_reservation(reservation_id: int, db: Session = Depends(get_db)):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")
    reservation.status = "cancelled"
    db.commit()
    return {"id": reservation.id, "status": "cancelled"}
