from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from .database import Base


class Member(Base):
    __tablename__ = "members"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trainer_id = Column(Integer, ForeignKey("trainer_settings.id"), nullable=False)
    name = Column(String, nullable=False, default="LINE ユーザー")
    line_user_id = Column(String, unique=True, nullable=False)
    goal_type = Column(String, default="")
    avatar_url = Column(String, default="")
    is_active = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    messages = relationship("ChatMessage", back_populates="member")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    sender = Column(String, nullable=False)  # "member" or "trainer"
    message_type = Column(String, nullable=False, default="text")  # "text" or "image"
    content = Column(Text, nullable=False)
    line_message_id = Column(String, default=None)
    timestamp = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    member = relationship("Member", back_populates="messages")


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


class TrainerSchedule(Base):
    __tablename__ = "trainer_schedules"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trainer_id = Column(Integer, ForeignKey("trainer_settings.id"), nullable=False)
    day_of_week = Column(Integer, nullable=False)  # 0=Mon ... 6=Sun
    start_hour = Column(Integer, nullable=False, default=10)
    end_hour = Column(Integer, nullable=False, default=20)
    is_active = Column(Integer, nullable=False, default=1)


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trainer_id = Column(Integer, ForeignKey("trainer_settings.id"), nullable=False)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    date = Column(String, nullable=False)  # "YYYY-MM-DD"
    start_hour = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default="confirmed")  # confirmed / cancelled
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    member = relationship("Member")


class ReservationConversationState(Base):
    __tablename__ = "reservation_conversation_states"

    id = Column(Integer, primary_key=True, autoincrement=True)
    line_user_id = Column(String, unique=True, nullable=False)
    step = Column(String, nullable=False, default="idle")  # idle / select_date / select_time / cancel_select
    selected_date = Column(String, nullable=True)
    updated_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
