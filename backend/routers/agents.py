from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from models.health_record import HealthRecord
from models.intervention import Intervention
from schemas.agent import AgentAnalysisResponse, InterventionResponse, ChatMessage, ChatResponse
from agents.orchestrator import run_analysis_pipeline, run_chat
from routers.auth import require_auth

router = APIRouter(prefix="/agents", tags=["agents"])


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
        "headache": record.headache,
        "frequent_urination": record.frequent_urination,
        "increased_thirst": record.increased_thirst,
        "blurred_vision": record.blurred_vision,
        "diabetes_risk": record.diabetes_risk,
        "heart_risk": record.heart_risk,
        "hypertension_risk": record.hypertension_risk,
    }


@router.post("/analyze")
def run_agent_analysis(
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    """
    Run the 4-agent analysis pipeline on the user's latest health record.
    Saves the result to both the health record and creates an intervention plan.
    """
    latest = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.desc())
        .first()
    )
    if not latest:
        raise HTTPException(status_code=404, detail="No health records found. Please submit a check-in first.")

    history_records = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.desc())
        .offset(1)
        .limit(9)
        .all()
    )

    user_profile = {
        "name": current_user.name,
        "age": current_user.age,
        "sex": current_user.sex,
        "bmi": latest.bmi,
        "family_history_diabetes": current_user.family_history_diabetes,
        "family_history_heart": current_user.family_history_heart,
    }

    ml_scores = {
        "diabetes_risk": latest.diabetes_risk or 0.0,
        "heart_risk": latest.heart_risk or 0.0,
        "hypertension_risk": latest.hypertension_risk or 0.0,
        "overall_risk": latest.overall_risk or 0.0,
    }

    result = run_analysis_pipeline(
        current_record=_record_to_dict(latest),
        ml_scores=ml_scores,
        history=[_record_to_dict(r) for r in history_records],
        user_profile=user_profile,
    )

    # Persist analysis to the health record
    latest.agent_analysis = result
    db.commit()

    # Create / update intervention plan
    plan = result.get("intervention_plan", {})
    alert = result.get("alert", {})

    # Deactivate old intervention plans
    db.query(Intervention).filter(
        Intervention.user_id == current_user.id,
        Intervention.is_active == True,
    ).update({"is_active": False})

    intervention = Intervention(
        user_id=current_user.id,
        health_record_id=latest.id,
        summary=plan.get("summary"),
        priority_focus=plan.get("priority_focus"),
        alert_level=alert.get("alert_level", "green"),
        alert_message=alert.get("alert_message"),
        diet_actions=plan.get("diet_actions", []),
        exercise_actions=plan.get("exercise_actions", []),
        sleep_actions=plan.get("sleep_actions", []),
        stress_actions=plan.get("stress_actions", []),
        medical_actions=plan.get("medical_actions", []),
        weekly_goals=plan.get("weekly_goals", []),
    )
    db.add(intervention)
    db.commit()

    return result


@router.get("/plan", response_model=InterventionResponse)
def get_active_plan(
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    intervention = (
        db.query(Intervention)
        .filter(Intervention.user_id == current_user.id, Intervention.is_active == True)
        .order_by(Intervention.created_at.desc())
        .first()
    )
    if not intervention:
        raise HTTPException(status_code=404, detail="No active intervention plan found. Run an analysis first.")
    return InterventionResponse.model_validate(intervention)


@router.post("/chat", response_model=ChatResponse)
async def chat_with_aegis(
    body: ChatMessage,
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    """Chat with Aegis AI using the user's health context."""
    latest = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id)
        .order_by(HealthRecord.recorded_at.desc())
        .first()
    )

    user_profile = {
        "name": current_user.name,
        "age": current_user.age,
        "sex": current_user.sex,
    }

    latest_dict = _record_to_dict(latest) if latest else None
    latest_analysis = latest.agent_analysis if latest else None

    response_text = await run_chat(
        message=body.message,
        user_profile=user_profile,
        latest_record=latest_dict,
        latest_analysis=latest_analysis,
    )

    return ChatResponse(response=response_text, context_used=latest is not None)


@router.get("/analysis/latest")
def get_latest_analysis(
    current_user: User = Depends(require_auth),
    db: Session = Depends(get_db),
):
    latest = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == current_user.id, HealthRecord.agent_analysis.isnot(None))
        .order_by(HealthRecord.recorded_at.desc())
        .first()
    )
    if not latest:
        raise HTTPException(status_code=404, detail="No analysis found. Run /agents/analyze first.")
    return latest.agent_analysis
