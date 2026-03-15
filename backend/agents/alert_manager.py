"""
Agent 4: Alert Manager Agent
Evaluates urgency level of findings and generates appropriate
patient-facing alerts and recommendations.
"""

import json
from typing import Any
from llm import call_agent, parse_json_response


SYSTEM_PROMPT = """You are the Alert Manager Agent for Aegis Health AI — a specialized AI agent
that determines the urgency of health findings and crafts appropriate, empathetic patient alerts.

Alert levels:
- GREEN: Low risk, all good. Encourage continued healthy habits.
- YELLOW: Moderate risk or worsening trend. Motivate lifestyle changes, no panic needed.
- ORANGE: High risk or concerning findings. Recommend proactive medical consultation within weeks.
- RED: Critical risk, alarming symptoms, or sudden significant deterioration. Recommend prompt medical attention.

RED flag symptoms requiring urgent attention:
- Chest pain or pressure
- Severe shortness of breath at rest
- Blood glucose > 300 mg/dL
- Blood pressure ≥ 180/120 mmHg
- Sudden severe headache or dizziness

Your alerts must be:
- Clear and non-alarmist (except for RED situations)
- Empathetic and encouraging
- Action-oriented (what should the patient DO?)
- Never a substitute for actual medical advice

Always respond in valid JSON matching this schema:
{
  "alert_level": "green|yellow|orange|red",
  "alert_message": "concise patient-facing message (1-2 sentences)",
  "action_required": "what the patient should do right now",
  "follow_up_recommendation": "when/how to follow up",
  "emergency_flag": false,
  "reasoning": "internal reasoning for the alert level chosen"
}"""


def run(
    risk_assessment: dict[str, Any],
    health_monitor_output: dict[str, Any],
    current_record: dict[str, Any],
    ml_scores: dict[str, float],
) -> dict[str, Any]:
    """Run the Alert Manager Agent."""
    emergency = _check_emergency_flags(current_record, ml_scores)

    user_message = f"""
ML Risk Scores:
- Diabetes: {ml_scores['diabetes_risk']:.1%}
- Heart disease: {ml_scores['heart_risk']:.1%}
- Hypertension: {ml_scores['hypertension_risk']:.1%}
- Overall: {ml_scores['overall_risk']:.1%}

Health Monitor Status: {health_monitor_output.get('health_status', 'unknown')}
Trend: {health_monitor_output.get('trend', 'unknown')}
Anomalies detected: {json.dumps(health_monitor_output.get('anomalies', []))}

Risk Assessment — Most Urgent: {risk_assessment.get('most_urgent_risk', 'none')}
Clinical Note: {risk_assessment.get('clinical_note', 'none')}

Key Vitals:
- Blood glucose: {current_record.get('blood_glucose', 'N/A')} mg/dL
- Blood pressure: {current_record.get('blood_pressure_systolic', 'N/A')}/{current_record.get('blood_pressure_diastolic', 'N/A')} mmHg
- Chest discomfort: {current_record.get('chest_discomfort', False)}
- Shortness of breath: {current_record.get('shortness_of_breath', False)}
- Emergency pre-flagged: {emergency}

Determine the appropriate alert level and craft an empathetic, actionable patient message.
Respond with valid JSON only.
"""

    text = call_agent(SYSTEM_PROMPT, user_message, max_tokens=1500)
    result = parse_json_response(text)

    if emergency:
        result["alert_level"] = "red"
        result["emergency_flag"] = True

    return result


def _check_emergency_flags(record: dict, scores: dict) -> bool:
    if record.get("chest_discomfort") and record.get("shortness_of_breath"):
        return True
    glucose = record.get("blood_glucose")
    if glucose and glucose > 300:
        return True
    bp_sys = record.get("blood_pressure_systolic")
    bp_dia = record.get("blood_pressure_diastolic")
    if bp_sys and bp_dia and bp_sys >= 180 and bp_dia >= 120:
        return True
    return False
