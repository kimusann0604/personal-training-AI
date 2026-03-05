import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from ..database import get_db
from ..models import GymSettings, TrainerSettings

router = APIRouter(prefix="/api/gym", tags=["gym"])


class GymSettingsResponse(BaseModel):
    id: int
    gym_name: str
    line_connected: bool
    full_auto_allowed: bool
    plan_type: str

    class Config:
        from_attributes = True


class GymSettingsUpdate(BaseModel):
    gym_name: Optional[str] = None
    line_connected: Optional[bool] = None
    full_auto_allowed: Optional[bool] = None
    plan_type: Optional[str] = None


class TrainerCreate(BaseModel):
    trainer_name: str


def _gym_to_response(g: GymSettings) -> dict:
    return {
        "id": g.id,
        "gym_name": g.gym_name,
        "line_connected": bool(g.line_connected),
        "full_auto_allowed": bool(g.full_auto_allowed),
        "plan_type": g.plan_type,
    }


def _trainer_to_response(t: TrainerSettings) -> dict:
    return {
        "id": t.id,
        "trainer_name": t.trainer_name,
        "avatar_url": t.avatar_url,
        "tone_style": t.tone_style,
        "first_person": t.first_person,
        "suffix_pattern": t.suffix_pattern,
        "emoji_frequency": t.emoji_frequency,
        "response_length": t.response_length,
        "meal_strictness": t.meal_strictness,
        "ai_mode": t.ai_mode,
        "auto_categories": json.loads(t.auto_categories),
        "gym_id": t.gym_id,
    }


@router.get("/{gym_id}/settings")
def get_gym_settings(gym_id: int, db: Session = Depends(get_db)):
    gym = db.query(GymSettings).filter(GymSettings.id == gym_id).first()
    if not gym:
        raise HTTPException(status_code=404, detail="Gym not found")
    return _gym_to_response(gym)


@router.put("/{gym_id}/settings")
def update_gym_settings(
    gym_id: int, body: GymSettingsUpdate, db: Session = Depends(get_db)
):
    gym = db.query(GymSettings).filter(GymSettings.id == gym_id).first()
    if not gym:
        raise HTTPException(status_code=404, detail="Gym not found")

    update_data = body.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key in ("line_connected", "full_auto_allowed"):
            value = int(value)
        setattr(gym, key, value)

    db.commit()
    db.refresh(gym)
    return _gym_to_response(gym)


@router.get("/{gym_id}/trainers")
def get_trainers(gym_id: int, db: Session = Depends(get_db)):
    trainers = (
        db.query(TrainerSettings).filter(TrainerSettings.gym_id == gym_id).all()
    )
    return [_trainer_to_response(t) for t in trainers]


@router.post("/{gym_id}/trainers")
def add_trainer(gym_id: int, body: TrainerCreate, db: Session = Depends(get_db)):
    trainer = TrainerSettings(trainer_name=body.trainer_name, gym_id=gym_id)
    db.add(trainer)
    db.commit()
    db.refresh(trainer)
    return _trainer_to_response(trainer)


@router.delete("/{gym_id}/trainers/{trainer_id}")
def delete_trainer(gym_id: int, trainer_id: int, db: Session = Depends(get_db)):
    trainer = (
        db.query(TrainerSettings)
        .filter(TrainerSettings.id == trainer_id, TrainerSettings.gym_id == gym_id)
        .first()
    )
    if not trainer:
        raise HTTPException(status_code=404, detail="Trainer not found")
    db.delete(trainer)
    db.commit()
    return {"success": True}
