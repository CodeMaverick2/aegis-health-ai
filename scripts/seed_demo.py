"""
Seed demo data for Aegis Health AI.
Creates a demo user with 14 days of health records showing a risk trajectory.

Usage:
    cd backend
    python ../scripts/seed_demo.py
"""

import sys
import os

_script_dir = os.path.dirname(os.path.abspath(__file__))
_parent_dir = os.path.dirname(_script_dir)

# Local dev: scripts/ sits next to backend/ → add backend/ to path
# Docker:    scripts/ copied into /app/scripts/, backend code is at /app/ → add /app
_backend_path = os.path.join(_parent_dir, "backend")
if os.path.isdir(_backend_path):
    sys.path.insert(0, _backend_path)   # local development
else:
    sys.path.insert(0, _parent_dir)     # running inside Docker at /app/scripts/

from datetime import datetime, timedelta, timezone
from database import SessionLocal, engine, Base
import models  # noqa — register all models
from models.user import User
from models.health_record import HealthRecord
from routers.auth import hash_password
from ml.predictor import predictor

Base.metadata.create_all(bind=engine)

DEMO_USER = {
    "email": "demo@aegishealth.ai",
    "name": "Alex Demo",
    "password": "demo1234",
    "age": 45,
    "sex": "male",
    "height_cm": 178.0,
    "weight_kg": 88.0,
    "family_history_diabetes": True,
    "family_history_heart": False,
}

# 14 days of check-ins: starts poor lifestyle, gradually improves
DAILY_RECORDS = [
    # Day 1 — high risk baseline
    dict(blood_pressure_systolic=145, blood_pressure_diastolic=92, heart_rate=84, blood_glucose=138,
         weight_kg=88.5, physical_activity_days=0, sleep_hours=5.5, smoking_status="former",
         alcohol_units_week=10, stress_level=9, diet_quality=3, fatigue=True, headache=True),
    dict(blood_pressure_systolic=142, blood_pressure_diastolic=90, heart_rate=82, blood_glucose=135,
         weight_kg=88.3, physical_activity_days=0, sleep_hours=5.0, smoking_status="former",
         alcohol_units_week=10, stress_level=9, diet_quality=3, fatigue=True),
    # Day 3 — starts making small changes
    dict(blood_pressure_systolic=140, blood_pressure_diastolic=89, heart_rate=80, blood_glucose=130,
         weight_kg=88.0, physical_activity_days=1, sleep_hours=6.0, smoking_status="former",
         alcohol_units_week=8, stress_level=8, diet_quality=4, fatigue=True),
    dict(blood_pressure_systolic=138, blood_pressure_diastolic=88, heart_rate=79, blood_glucose=128,
         weight_kg=87.8, physical_activity_days=1, sleep_hours=6.5, smoking_status="former",
         alcohol_units_week=7, stress_level=8, diet_quality=4),
    dict(blood_pressure_systolic=136, blood_pressure_diastolic=87, heart_rate=78, blood_glucose=125,
         weight_kg=87.5, physical_activity_days=2, sleep_hours=6.5, smoking_status="former",
         alcohol_units_week=6, stress_level=7, diet_quality=5),
    # Day 6 — consistent improvement
    dict(blood_pressure_systolic=134, blood_pressure_diastolic=86, heart_rate=76, blood_glucose=120,
         weight_kg=87.2, physical_activity_days=2, sleep_hours=7.0, smoking_status="former",
         alcohol_units_week=5, stress_level=7, diet_quality=5),
    dict(blood_pressure_systolic=132, blood_pressure_diastolic=85, heart_rate=75, blood_glucose=118,
         weight_kg=87.0, physical_activity_days=3, sleep_hours=7.0, smoking_status="former",
         alcohol_units_week=4, stress_level=6, diet_quality=6),
    dict(blood_pressure_systolic=130, blood_pressure_diastolic=84, heart_rate=74, blood_glucose=115,
         weight_kg=86.8, physical_activity_days=3, sleep_hours=7.5, smoking_status="former",
         alcohol_units_week=4, stress_level=6, diet_quality=6),
    # Day 9 — notable improvement
    dict(blood_pressure_systolic=128, blood_pressure_diastolic=82, heart_rate=73, blood_glucose=112,
         weight_kg=86.5, physical_activity_days=4, sleep_hours=7.5, smoking_status="former",
         alcohol_units_week=3, stress_level=5, diet_quality=7),
    dict(blood_pressure_systolic=126, blood_pressure_diastolic=81, heart_rate=72, blood_glucose=108,
         weight_kg=86.2, physical_activity_days=4, sleep_hours=7.5, smoking_status="former",
         alcohol_units_week=3, stress_level=5, diet_quality=7),
    dict(blood_pressure_systolic=124, blood_pressure_diastolic=80, heart_rate=71, blood_glucose=105,
         weight_kg=86.0, physical_activity_days=4, sleep_hours=8.0, smoking_status="former",
         alcohol_units_week=2, stress_level=4, diet_quality=7),
    # Day 12 — sustained good habits
    dict(blood_pressure_systolic=122, blood_pressure_diastolic=79, heart_rate=70, blood_glucose=102,
         weight_kg=85.7, physical_activity_days=5, sleep_hours=8.0, smoking_status="former",
         alcohol_units_week=2, stress_level=4, diet_quality=8),
    dict(blood_pressure_systolic=121, blood_pressure_diastolic=78, heart_rate=69, blood_glucose=100,
         weight_kg=85.5, physical_activity_days=5, sleep_hours=8.0, smoking_status="former",
         alcohol_units_week=1, stress_level=3, diet_quality=8),
    dict(blood_pressure_systolic=120, blood_pressure_diastolic=78, heart_rate=68, blood_glucose=98,
         weight_kg=85.2, physical_activity_days=5, sleep_hours=8.0, smoking_status="former",
         alcohol_units_week=1, stress_level=3, diet_quality=8),
]


def seed():
    db = SessionLocal()
    try:
        # Check if demo user already exists
        existing = db.query(User).filter(User.email == DEMO_USER["email"]).first()
        if existing:
            print(f"Demo user already exists (id={existing.id}). Delete and re-run to reset.")
            return

        user = User(
            email=DEMO_USER["email"],
            name=DEMO_USER["name"],
            hashed_password=hash_password(DEMO_USER["password"]),
            age=DEMO_USER["age"],
            sex=DEMO_USER["sex"],
            height_cm=DEMO_USER["height_cm"],
            weight_kg=DEMO_USER["weight_kg"],
            family_history_diabetes=DEMO_USER["family_history_diabetes"],
            family_history_heart=DEMO_USER["family_history_heart"],
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"Created demo user: {user.email} (id={user.id})")

        base_date = datetime.now(timezone.utc) - timedelta(days=len(DAILY_RECORDS))

        for i, record_data in enumerate(DAILY_RECORDS):
            weight = record_data.get("weight_kg", user.weight_kg)
            bmi = round(weight / (user.height_cm / 100) ** 2, 1) if weight and user.height_cm else None

            scores = predictor.predict(
                age=user.age, sex=user.sex, bmi=bmi,
                blood_pressure_systolic=record_data.get("blood_pressure_systolic"),
                blood_pressure_diastolic=record_data.get("blood_pressure_diastolic"),
                blood_glucose=record_data.get("blood_glucose"),
                heart_rate=record_data.get("heart_rate"),
                physical_activity_days=record_data.get("physical_activity_days"),
                sleep_hours=record_data.get("sleep_hours"),
                smoking_status=record_data.get("smoking_status"),
                alcohol_units_week=record_data.get("alcohol_units_week"),
                stress_level=record_data.get("stress_level"),
                diet_quality=record_data.get("diet_quality"),
                family_history_diabetes=user.family_history_diabetes,
                family_history_heart=user.family_history_heart,
                chest_discomfort=record_data.get("chest_discomfort", False),
                shortness_of_breath=record_data.get("shortness_of_breath", False),
                fatigue=record_data.get("fatigue", False),
                dizziness=record_data.get("dizziness", False),
                frequent_urination=record_data.get("frequent_urination", False),
                increased_thirst=record_data.get("increased_thirst", False),
            )

            record = HealthRecord(
                user_id=user.id,
                recorded_at=base_date + timedelta(days=i),
                weight_kg=weight,
                bmi=bmi,
                blood_pressure_systolic=record_data.get("blood_pressure_systolic"),
                blood_pressure_diastolic=record_data.get("blood_pressure_diastolic"),
                heart_rate=record_data.get("heart_rate"),
                blood_glucose=record_data.get("blood_glucose"),
                physical_activity_days=record_data.get("physical_activity_days"),
                sleep_hours=record_data.get("sleep_hours"),
                smoking_status=record_data.get("smoking_status"),
                alcohol_units_week=record_data.get("alcohol_units_week"),
                stress_level=record_data.get("stress_level"),
                diet_quality=record_data.get("diet_quality"),
                chest_discomfort=record_data.get("chest_discomfort", False),
                shortness_of_breath=record_data.get("shortness_of_breath", False),
                fatigue=record_data.get("fatigue", False),
                dizziness=record_data.get("dizziness", False),
                headache=record_data.get("headache", False),
                frequent_urination=record_data.get("frequent_urination", False),
                increased_thirst=record_data.get("increased_thirst", False),
                blurred_vision=record_data.get("blurred_vision", False),
                **scores,
            )
            db.add(record)
            print(f"  Day {i+1:2d} | Glucose: {record_data.get('blood_glucose')} mg/dL | "
                  f"Risk: {scores['overall_risk']:.0%}")

        db.commit()
        print(f"\nSeeded {len(DAILY_RECORDS)} health records.")
        print(f"\nDemo credentials:")
        print(f"  Email:    {DEMO_USER['email']}")
        print(f"  Password: {DEMO_USER['password']}")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
