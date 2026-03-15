from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class AgentAnalysisResponse(BaseModel):
    health_status: str
    anomalies: list[str]
    risk_scores: dict[str, float]
    risk_explanations: dict[str, str]
    intervention_plan: dict[str, Any]
    alert_level: str
    alert_message: str
    agent_reasoning: list[dict[str, str]]


class InterventionResponse(BaseModel):
    id: int
    summary: Optional[str]
    priority_focus: Optional[str]
    alert_level: str
    alert_message: Optional[str]
    diet_actions: Optional[list]
    exercise_actions: Optional[list]
    sleep_actions: Optional[list]
    stress_actions: Optional[list]
    medical_actions: Optional[list]
    weekly_goals: Optional[list]
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatMessage(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str
    context_used: bool
