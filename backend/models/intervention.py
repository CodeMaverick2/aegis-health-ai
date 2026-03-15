from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    health_record_id = Column(Integer, ForeignKey("health_records.id"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Plan details (AI-generated)
    summary = Column(String, nullable=True)
    priority_focus = Column(String, nullable=True)    # e.g. "Blood Sugar Control"
    alert_level = Column(String, default="green")     # green | yellow | orange | red
    alert_message = Column(String, nullable=True)

    # Structured plan
    diet_actions = Column(JSON, nullable=True)        # List of action items
    exercise_actions = Column(JSON, nullable=True)
    sleep_actions = Column(JSON, nullable=True)
    stress_actions = Column(JSON, nullable=True)
    medical_actions = Column(JSON, nullable=True)     # Doctor visits, tests
    weekly_goals = Column(JSON, nullable=True)        # 4-week goals

    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="interventions")
