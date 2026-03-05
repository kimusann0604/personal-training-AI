from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import TrainerSettings, GymSettings
from .routers import trainer, owner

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
    finally:
        db.close()


@app.get("/")
def root():
    return {"status": "ok", "service": "GymAI Backend"}
