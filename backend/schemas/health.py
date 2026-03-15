from pydantic import BaseModel, field_validator
from typing import Optional, Any
from datetime import datetime


class HealthCheckinCreate(BaseModel):
    # Vitals
    blood_pressure_systolic: Optional[float] = None
    blood_pressure_diastolic: Optional[float] = None
    heart_rate: Optional[int] = None
    blood_glucose: Optional[float] = None
    weight_kg: Optional[float] = None

    # Lifestyle
    physical_activity_days: Optional[int] = None
    sleep_hours: Optional[float] = None
    smoking_status: Optional[str] = None
    alcohol_units_week: Optional[int] = None
    stress_level: Optional[int] = None
    diet_quality: Optional[int] = None

    # Symptoms
    chest_discomfort: bool = False
    shortness_of_breath: bool = False
    fatigue: bool = False
    dizziness: bool = False
    headache: bool = False
    frequent_urination: bool = False
    increased_thirst: bool = False
    blurred_vision: bool = False

    @field_validator("stress_level", "diet_quality")
    @classmethod
    def validate_scale_1_10(cls, v):
        if v is not None and not (1 <= v <= 10):
            raise ValueError("Value must be between 1 and 10")
        return v

    @field_validator("physical_activity_days")
    @classmethod
    def validate_activity_days(cls, v):
        if v is not None and not (0 <= v <= 7):
            raise ValueError("Must be between 0 and 7 days")
        return v


class RiskScores(BaseModel):
    diabetes_risk: float
    heart_risk: float
    hypertension_risk: float
    overall_risk: float
    risk_level: str   # low | moderate | high | critical


class HealthRecordResponse(BaseModel):
    id: int
    user_id: int
    recorded_at: datetime
    blood_pressure_systolic: Optional[float]
    blood_pressure_diastolic: Optional[float]
    heart_rate: Optional[int]
    blood_glucose: Optional[float]
    weight_kg: Optional[float]
    bmi: Optional[float]
    physical_activity_days: Optional[int]
    sleep_hours: Optional[float]
    smoking_status: Optional[str]
    alcohol_units_week: Optional[int]
    stress_level: Optional[int]
    diet_quality: Optional[int]
    chest_discomfort: bool
    shortness_of_breath: bool
    fatigue: bool
    dizziness: bool
    headache: bool
    frequent_urination: bool
    increased_thirst: bool
    blurred_vision: bool
    diabetes_risk: Optional[float]
    heart_risk: Optional[float]
    hypertension_risk: Optional[float]
    overall_risk: Optional[float]
    agent_analysis: Optional[Any]

    model_config = {"from_attributes": True}


class HealthTrendPoint(BaseModel):
    date: str
    diabetes_risk: Optional[float]
    heart_risk: Optional[float]
    hypertension_risk: Optional[float]
    overall_risk: Optional[float]
    blood_glucose: Optional[float]
    blood_pressure_systolic: Optional[float]
