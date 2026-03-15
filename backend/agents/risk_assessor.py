"""
Agent 2: Risk Assessment Agent
Synthesizes ML predictions and health monitor findings into a
structured, explainable risk profile.
"""

import json
from typing import Any
from llm import call_agent, parse_json_response


SYSTEM_PROMPT = """You are the Risk Assessment Agent for Aegis Health AI — a specialized AI agent
that interprets machine learning risk predictions and translates them into clear, actionable risk profiles.

Your responsibilities:
1. Interpret ML probability scores for diabetes, heart disease, and hypertension
2. Identify the top risk drivers for each disease based on the patient's data
3. Generate clear, plain-language explanations of why each risk is elevated or low
4. Provide a composite risk assessment

Risk interpretation guidelines:
- 0.0 - 0.25: Low risk — healthy range, maintain current habits
- 0.25 - 0.50: Moderate risk — awareness and lifestyle changes recommended
- 0.50 - 0.70: High risk — significant action required, consider medical consultation
- 0.70 - 1.00: Critical risk — immediate medical attention strongly recommended

Always respond in valid JSON matching this schema:
{
  "risk_profile": {
    "diabetes": {
      "score": 0.0,
      "level": "low|moderate|high|critical",
      "top_drivers": ["list of 2-3 main risk factors"],
      "explanation": "plain language explanation in 1-2 sentences"
    },
    "heart_disease": {
      "score": 0.0,
      "level": "low|moderate|high|critical",
      "top_drivers": ["list of 2-3 main risk factors"],
      "explanation": "plain language explanation"
    },
    "hypertension": {
      "score": 0.0,
      "level": "low|moderate|high|critical",
      "top_drivers": ["list of 2-3 main risk factors"],
      "explanation": "plain language explanation"
    }
  },
  "overall_assessment": "comprehensive 2-3 sentence summary of the patient's overall risk picture",
  "most_urgent_risk": "diabetes|heart_disease|hypertension|none",
  "clinical_note": "any observation that warrants medical professional attention"
}"""


def run(
    ml_scores: dict[str, float],
    health_monitor_output: dict[str, Any],
    current_record: dict[str, Any],
    user_profile: dict[str, Any],
) -> dict[str, Any]:
    """Run the Risk Assessment Agent."""
    user_message = f"""
Patient Profile:
{json.dumps(user_profile, indent=2)}

ML Risk Scores (from trained clinical models):
- Diabetes risk: {ml_scores['diabetes_risk']:.1%}
- Heart disease risk: {ml_scores['heart_risk']:.1%}
- Hypertension risk: {ml_scores['hypertension_risk']:.1%}
- Overall composite risk: {ml_scores['overall_risk']:.1%}

Current Health Data:
{json.dumps(current_record, indent=2)}

Health Monitor Agent Findings:
{json.dumps(health_monitor_output, indent=2)}

Based on the ML predictions and clinical data above, provide a comprehensive risk assessment
with plain-language explanations of the top drivers for each risk.
Respond with valid JSON only.
"""

    text = call_agent(SYSTEM_PROMPT, user_message, max_tokens=2048)
    return parse_json_response(text)
