"""
Agent 1: Health Monitor Agent
Analyzes current health check-in against historical baseline
and identifies anomalies and trends.
"""

import json
from typing import Any
from llm import call_agent, parse_json_response


SYSTEM_PROMPT = """You are the Health Monitor Agent for Aegis Health AI — a specialized AI agent
focused exclusively on analyzing a patient's health data and identifying patterns, anomalies, and trends.

Your responsibilities:
1. Compare today's vitals and lifestyle data against the patient's historical baseline
2. Identify any concerning values or sudden changes
3. Flag symptoms that may warrant attention
4. Summarize the patient's overall health status concisely

Clinical reference ranges:
- Blood pressure: Normal < 120/80, Elevated 120-129/<80, Stage 1 HTN 130-139/80-89, Stage 2 ≥140/90
- Fasting blood glucose: Normal < 100, Prediabetes 100-125, Diabetes ≥ 126 mg/dL
- Heart rate: Normal 60-100 bpm at rest
- BMI: Underweight <18.5, Normal 18.5-24.9, Overweight 25-29.9, Obese ≥30
- Sleep: Adults need 7-9 hours
- Physical activity: WHO recommends ≥150 min/week (≥3-4 days)

Always respond in valid JSON matching this schema:
{
  "health_status": "stable|attention_needed|concerning|critical",
  "summary": "concise 2-3 sentence summary of overall health status",
  "anomalies": ["list of specific concerning findings"],
  "positive_findings": ["list of healthy/improving aspects"],
  "trend": "improving|stable|declining|insufficient_data",
  "priority_areas": ["ordered list of top 3 areas needing focus"]
}"""


def run(
    current_record: dict[str, Any],
    history: list[dict[str, Any]],
    user_profile: dict[str, Any],
) -> dict[str, Any]:
    """Run the Health Monitor Agent analysis."""
    history_summary = _summarize_history(history)

    user_message = f"""
Patient Profile:
{json.dumps(user_profile, indent=2)}

Today's Health Check-In:
{json.dumps(current_record, indent=2)}

Historical Baseline (last {len(history)} check-ins):
{json.dumps(history_summary, indent=2)}

Analyze today's data against this baseline. Identify anomalies, trends, and areas of concern.
Respond with valid JSON only.
"""

    text = call_agent(SYSTEM_PROMPT, user_message, max_tokens=2048)
    return parse_json_response(text)


def _summarize_history(history: list[dict]) -> dict:
    if not history:
        return {"records": 0, "message": "No prior check-ins available"}

    def avg(key: str) -> float | None:
        vals = [r[key] for r in history if r.get(key) is not None]
        return round(sum(vals) / len(vals), 1) if vals else None

    return {
        "records": len(history),
        "avg_blood_glucose": avg("blood_glucose"),
        "avg_systolic": avg("blood_pressure_systolic"),
        "avg_diastolic": avg("blood_pressure_diastolic"),
        "avg_heart_rate": avg("heart_rate"),
        "avg_bmi": avg("bmi"),
        "avg_sleep_hours": avg("sleep_hours"),
        "avg_stress_level": avg("stress_level"),
        "avg_activity_days": avg("physical_activity_days"),
        "avg_diet_quality": avg("diet_quality"),
        "avg_diabetes_risk": avg("diabetes_risk"),
        "avg_heart_risk": avg("heart_risk"),
        "avg_hypertension_risk": avg("hypertension_risk"),
    }
