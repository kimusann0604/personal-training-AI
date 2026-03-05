from sqlalchemy import Column, Integer, String, Text
from .database import Base


class TrainerSettings(Base):
    __tablename__ = "trainer_settings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trainer_name = Column(String, nullable=False, default="トレーナー太郎")
    avatar_url = Column(String, default="/placeholder-trainer.png")
    tone_style = Column(String, nullable=False, default="friendly")
    first_person = Column(String, nullable=False, default="私")
    suffix_pattern = Column(String, nullable=False, default="ですます")
    emoji_frequency = Column(Integer, nullable=False, default=3)
    response_length = Column(String, nullable=False, default="medium")
    meal_strictness = Column(String, nullable=False, default="normal")
    ai_mode = Column(String, nullable=False, default="semi_auto")
    auto_categories = Column(
        Text,
        nullable=False,
        default='["meal","reservation","question","admin","motivation"]',
    )
    gym_id = Column(Integer, default=1)


class GymSettings(Base):
    __tablename__ = "gym_settings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    gym_name = Column(String, nullable=False, default="FitLife パーソナルジム")
    line_connected = Column(Integer, nullable=False, default=1)
    full_auto_allowed = Column(Integer, nullable=False, default=1)
    plan_type = Column(String, nullable=False, default="pro")
