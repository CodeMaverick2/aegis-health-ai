from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from database import get_db
from models.user import User
from models.health_record import HealthRecord
from schemas.health import HealthCheckinCreate, HealthRecordResponse, HealthTrendPoint
from ml.predictor import predictor
from routers.auth import require_auth

router = APIRouter(prefix="/health", tags=["health"])


def _compute_bmi(weight_kg: Optional[float], height_cm: Optional[float]) -> Optional[float]:
    if weight_kg and height_cm and height_cm > 0:
        return round(weight_kg / (height_cm / 100) ** 2, 1)
    return None


def _record_to_dict(record: HealthRecord) -> dict:
    return {
        "blood_pressure_systolic": record.blood_pressure_systolic,
        "blood_pressure_diastolic": record.blood_pressure_diastolic,
        "heart_rate": record.heart_rate,
        "blood_glucose": record.blood_glucose,
        "bmi": record.bmi,
        "physical_activity_days": record.physical_activity_days,
        "sleep_hours": record.sleep_hours,
        "smoking_status": record.smoking_status,
        "alcohol_units_week": record.alcohol_units_week,
        "stress_level": record.stress_level,
        "diet_quality": record.diet_quality,
        "chest_discomfort": record.chest_discomfort,
        "shortness_of_breath": record.shortness_of_breath,
        "fatigue": record.fatigue,
        "dizziness": record.dizziness,
        "frequent_urination": record.frequent_urination,
        "increased_thirst": record.increased_thirst,
        "diabetes_risk": record.diabetes_risk,
        "heart_risk": record.heart_risk,
        "hypertension_risk": record.hypertension_risk,
    }


@router.post("/checkin", response_model=HealthRecordResponse, status_code=201)
def submit_checkin(
    body: HealthCheckinCreate,
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    weight = body.weight_kg or current_user.weight_kg
    bmi = _compute_bmi(weight, current_user.height_cm)

    # Run ML predictions
    scores = predictor.predict(
        age=current_user.age,
        sex=current_user.sex,
        bmi=bmi,
        blood_pressure_systolic=body.blood_pressure_systolic,
        blood_pressure_diastolic=body.blood_pressure_diastolic,
        blood_glucose=body.blood_glucose,
        heart_rate=body.heart_rate,
        physical_activity_days=body.physical_activity_days,
        sleep_hours=body.sleep_hours,
        smoking_status=body.smoking_status,
        alcohol_units_week=body.alcohol_units_week,
        stress_level=body.stress_level,
        diet_quality=body.diet_quality,
        family_history_diabetes=current_user.family_history_diabetes,
        family_history_heart=current_user.family_history_heart,
        chest_discomfort=body.chest_discomfort,
        shortness_of_breath=body.shortness_of_breath,
        fatigue=body.fatigue,
        dizziness=body.dizziness,
        frequent_urination=body.frequent_urination,
        increased_thirst=body.increased_thirst,
    )

    # Exclude weight_kg from spread since we already handle it with the resolved value
    checkin_data = body.model_dump(exclude={"weight_kg"})

    record = HealthRecord(
        user_id=current_user.id,
        weight_kg=weight,
        bmi=bmi,
        **checkin_data,
        **scores,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return HealthRecordResponse.model_validate(record)


@router.get("/history", response_model=list[HealthRecordResponse])
def get_history(
    limit: int = 30,
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    records = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.desc())
        .limit(limit)
        .all()
    )
    return [HealthRecordResponse.model_validate(r) for r in records]


@router.get("/latest", response_model=HealthRecordResponse)
def get_latest(
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    record = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="No health records found")
    return HealthRecordResponse.model_validate(record)


@router.get("/trends", response_model=list[HealthTrendPoint])
def get_trends(
    days: int = 14,
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    records = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.asc())
        .limit(days)
        .all()
    )
    return [
        HealthTrendPoint(
            date=r.recorded_at.strftime("%Y-%m-%d"),
            diabetes_risk=r.diabetes_risk,
            heart_risk=r.heart_risk,
            hypertension_risk=r.hypertension_risk,
            overall_risk=r.overall_risk,
            blood_glucose=r.blood_glucose,
            blood_pressure_systolic=r.blood_pressure_systolic,
        )
        for r in records
    ]
