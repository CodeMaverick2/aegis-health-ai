from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class HealthRecord(Base):
    __tablename__ = "health_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    recorded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Vitals
    blood_pressure_systolic = Column(Float, nullable=True)
    blood_pressure_diastolic = Column(Float, nullable=True)
    heart_rate = Column(Integer, nullable=True)
    blood_glucose = Column(Float, nullable=True)   # mg/dL fasting
    weight_kg = Column(Float, nullable=True)
    bmi = Column(Float, nullable=True)

    # Lifestyle
    physical_activity_days = Column(Integer, nullable=True)  # days/week
    sleep_hours = Column(Float, nullable=True)
    smoking_status = Column(String, nullable=True)           # never | former | current
    alcohol_units_week = Column(Integer, nullable=True)
    stress_level = Column(Integer, nullable=True)            # 1-10
    diet_quality = Column(Integer, nullable=True)            # 1-10

    # Symptoms
    chest_discomfort = Column(Boolean, default=False)
    shortness_of_breath = Column(Boolean, default=False)
    fatigue = Column(Boolean, default=False)
    dizziness = Column(Boolean, default=False)
    headache = Column(Boolean, default=False)
    frequent_urination = Column(Boolean, default=False)
    increased_thirst = Column(Boolean, default=False)
    blurred_vision = Column(Boolean, default=False)

    # ML Risk Scores (stored after prediction)
    diabetes_risk = Column(Float, nullable=True)      # 0.0 - 1.0
    heart_risk = Column(Float, nullable=True)          # 0.0 - 1.0
    hypertension_risk = Column(Float, nullable=True)   # 0.0 - 1.0
    overall_risk = Column(Float, nullable=True)        # composite

    # AI Analysis
    agent_analysis = Column(JSON, nullable=True)       # Full agent output

    user = relationship("User", back_populates="health_records")
