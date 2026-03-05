import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from ..database import get_db
from ..models import TrainerSettings

router = APIRouter(prefix="/api/trainer", tags=["trainer"])


class TrainerSettingsResponse(BaseModel):
    id: int
    trainer_name: str
    avatar_url: Optional[str]
    tone_style: str
    first_person: str
    suffix_pattern: str
    emoji_frequency: int
    response_length: str
    meal_strictness: str
    ai_mode: str
    auto_categories: List[str]
    gym_id: int

    class Config:
        from_attributes = True


class TrainerSettingsUpdate(BaseModel):
    trainer_name: Optional[str] = None
    tone_style: Optional[str] = None
    first_person: Optional[str] = None
    suffix_pattern: Optional[str] = None
    emoji_frequency: Optional[int] = None
    response_length: Optional[str] = None
    meal_strictness: Optional[str] = None
    ai_mode: Optional[str] = None
    auto_categories: Optional[List[str]] = None


def _to_response(t: TrainerSettings) -> dict:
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


@router.get("/{trainer_id}/settings")
def get_trainer_settings(trainer_id: int, db: Session = Depends(get_db)):
    trainer = db.query(TrainerSettings).filter(TrainerSettings.id == trainer_id).first()
    if not trainer:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return _to_response(trainer)


@router.put("/{trainer_id}/settings")
def update_trainer_settings(
    trainer_id: int, body: TrainerSettingsUpdate, db: Session = Depends(get_db)
):
    trainer = db.query(TrainerSettings).filter(TrainerSettings.id == trainer_id).first()
    if not trainer:
        raise HTTPException(status_code=404, detail="Trainer not found")

    update_data = body.model_dump(exclude_unset=True)
    if "auto_categories" in update_data:
        update_data["auto_categories"] = json.dumps(update_data["auto_categories"])

    for key, value in update_data.items():
        setattr(trainer, key, value)

    db.commit()
    db.refresh(trainer)
    return _to_response(trainer)
