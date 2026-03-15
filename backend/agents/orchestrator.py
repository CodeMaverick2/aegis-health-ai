"""
Agent Orchestrator for Aegis Health AI.
Coordinates the 4-agent pipeline: Monitor → Assess → Plan → Alert.
"""

import asyncio
import logging
from typing import Any

from llm import call_agent
from agents import health_monitor, risk_assessor, intervention_planner, alert_manager

logger = logging.getLogger(__name__)

# Default fallback outputs when an agent fails
_MONITOR_FALLBACK = {
    "health_status": "stable",
    "summary": "Health monitoring unavailable. ML risk scores are still available below.",
    "anomalies": [],
    "positive_findings": [],
    "trend": "insufficient_data",
    "priority_areas": [],
}
_RISK_FALLBACK = {
    "risk_profile": {},
    "overall_assessment": "Risk interpretation unavailable. Please review your ML scores directly.",
    "most_urgent_risk": "none",
    "clinical_note": "",
}
_PLAN_FALLBACK = {
    "summary": "Personalized plan unavailable at this time. Please re-run analysis.",
    "priority_focus": None,
    "diet_actions": [],
    "exercise_actions": [],
    "sleep_actions": [],
    "stress_actions": [],
    "medical_actions": [],
    "weekly_goals": [],
}
_ALERT_FALLBACK = {
    "alert_level": "yellow",
    "alert_message": "Alert evaluation unavailable. Please review your risk scores.",
    "action_required": False,
    "follow_up_recommendation": "Re-run analysis when available.",
}


def _safe_run(fn, fallback: dict, **kwargs) -> dict:
    """Run an agent function and return fallback dict on any failure."""
    try:
        return fn(**kwargs)
    except Exception as e:
        logger.error("Agent %s failed: %s", fn.__module__, e, exc_info=True)
        return fallback


def run_analysis_pipeline(
    current_record: dict[str, Any],
    ml_scores: dict[str, float],
    history: list[dict[str, Any]],
    user_profile: dict[str, Any],
) -> dict[str, Any]:
    """
    Execute the full 4-agent analysis pipeline.
    Each agent is fault-isolated — a failure in one returns a safe fallback
    and allows the remaining agents to continue.

    Returns:
        Comprehensive agent analysis result with all 4 agent outputs.
    """
    # Agent 1: Health Monitor
    monitor_output = _safe_run(
        health_monitor.run,
        fallback=_MONITOR_FALLBACK,
        current_record=current_record,
        history=history,
        user_profile=user_profile,
    )

    # Agent 2: Risk Assessor
    risk_output = _safe_run(
        risk_assessor.run,
        fallback=_RISK_FALLBACK,
        ml_scores=ml_scores,
        health_monitor_output=monitor_output,
        current_record=current_record,
        user_profile=user_profile,
    )

    # Agent 3: Intervention Planner
    plan_output = _safe_run(
        intervention_planner.run,
        fallback=_PLAN_FALLBACK,
        risk_assessment=risk_output,
        current_record=current_record,
        user_profile=user_profile,
        health_monitor_output=monitor_output,
    )

    # Agent 4: Alert Manager
    alert_output = _safe_run(
        alert_manager.run,
        fallback=_ALERT_FALLBACK,
        risk_assessment=risk_output,
        health_monitor_output=monitor_output,
        current_record=current_record,
        ml_scores=ml_scores,
    )

    return {
        "health_monitor":    monitor_output,
        "risk_assessment":   risk_output,
        "intervention_plan": plan_output,
        "alert":             alert_output,
        "ml_scores":         ml_scores,
    }


async def run_chat(
    message: str,
    user_profile: dict[str, Any],
    latest_record: dict[str, Any] | None,
    latest_analysis: dict[str, Any] | None,
) -> str:
    """
    Run a conversational health AI chat turn.
    Context-aware: uses the user's actual health data.
    Runs the blocking LLM call in a thread to avoid blocking the event loop.
    """
    system_prompt = """You are Aegis, a compassionate and knowledgeable AI health companion.
You help users understand their health risk scores, explain medical concepts in plain language,
and motivate positive lifestyle changes. You are supportive, non-alarmist, and always remind
users that you complement but never replace their doctor.

Guidelines:
- Be warm, empathetic, and encouraging
- Use plain language, avoid jargon
- Ground answers in the user's actual health data when available
- Always recommend professional medical advice for clinical decisions
- Keep responses concise (2-4 paragraphs max)
- Never diagnose — explain risk factors and suggest proactive steps"""

    context_parts = [
        f"User: {user_profile.get('name', 'the patient')}, age {user_profile.get('age', 'unknown')}"
    ]

    if latest_record:
        context_parts.append(
            f"Latest vitals: glucose {latest_record.get('blood_glucose', 'N/A')} mg/dL, "
            f"BP {latest_record.get('blood_pressure_systolic', 'N/A')}/{latest_record.get('blood_pressure_diastolic', 'N/A')} mmHg, "
            f"BMI {latest_record.get('bmi', 'N/A')}, "
            f"activity {latest_record.get('physical_activity_days', 'N/A')} days/week"
        )

    if latest_analysis:
        scores = latest_analysis.get("ml_scores", {})
        context_parts.append(
            f"Risk scores: diabetes {scores.get('diabetes_risk', 0):.0%}, "
            f"heart {scores.get('heart_risk', 0):.0%}, "
            f"hypertension {scores.get('hypertension_risk', 0):.0%}"
        )

    context = "\n".join(context_parts)
    user_content = f"Context about this user:\n{context}\n\nUser question: {message}"

    # Run blocking LLM call in thread pool so we don't block FastAPI's event loop
    return await asyncio.to_thread(
        call_agent, system_prompt, user_content, 1024, 0.5
    )
