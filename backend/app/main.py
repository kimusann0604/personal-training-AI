from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import TrainerSettings, GymSettings, Member, ChatMessage, TrainerSchedule
from .routers import trainer, owner, line_webhook, chat, reservation

app = FastAPI(title="GymAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(trainer.router)
app.include_router(owner.router)
app.include_router(line_webhook.router)
app.include_router(chat.router)
app.include_router(reservation.router)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if not db.query(TrainerSettings).first():
            db.add(
                TrainerSettings(
                    trainer_name="山田 健太",
                    tone_style="friendly",
                    first_person="僕",
                    suffix_pattern="だよ・だね",
                    emoji_frequency=4,
                    response_length="medium",
                    meal_strictness="normal",
                    ai_mode="semi_auto",
                    gym_id=1,
                )
            )
            db.commit()

        if not db.query(GymSettings).first():
            db.add(
                GymSettings(
                    gym_name="FitLife パーソナルジム",
                    line_connected=1,
                    full_auto_allowed=1,
                    plan_type="pro",
                )
            )
            db.commit()
        # Seed default trainer schedule (Mon-Fri 10:00-20:00)
        trainer = db.query(TrainerSettings).first()
        if trainer and not db.query(TrainerSchedule).filter(TrainerSchedule.trainer_id == trainer.id).first():
            for dow in range(7):
                db.add(
                    TrainerSchedule(
                        trainer_id=trainer.id,
                        day_of_week=dow,
                        start_hour=10,
                        end_hour=20,
                        is_active=1 if dow < 5 else 0,  # Mon-Fri active
                    )
                )
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {"status": "ok", "service": "GymAI Backend"}
