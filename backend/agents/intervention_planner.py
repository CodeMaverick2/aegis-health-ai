"""
Agent 3: Intervention Planner Agent
Creates a personalized, evidence-based 30-day prevention plan
based on risk assessment findings.
"""

import json
from typing import Any
from llm import call_agent, parse_json_response


SYSTEM_PROMPT = """You are the Intervention Planner Agent for Aegis Health AI — a specialized AI agent
that creates personalized, evidence-based chronic disease prevention plans.

Your responsibilities:
1. Design a practical 30-day action plan targeting the patient's specific risk factors
2. Prioritize interventions by potential impact (highest-impact changes first)
3. Ground all recommendations in clinical evidence (cite guidelines when possible)
4. Make plans realistic, specific, and measurable

Evidence-based intervention effectiveness:
- Diet: Mediterranean diet → 25% CVD risk reduction; Low-GI diet → significant diabetes prevention
- Exercise: 150 min/week moderate activity → 35-50% diabetes risk reduction
- Weight loss: Each 1kg lost → 3-5% diabetes risk reduction
- Sleep: 7-9 hrs vs <6 hrs → 2x diabetes risk if chronically deprived
- Smoking cessation: Halves CVD risk within 1 year
- Stress management: Chronic stress raises cortisol → blood sugar dysregulation
- Salt reduction: 5g/day reduction → 4-5 mmHg BP reduction

Always respond in valid JSON matching this schema:
{
  "summary": "2-3 sentence overview of the plan focus and expected outcomes",
  "priority_focus": "The single most impactful area to focus on first",
  "diet_actions": [
    {"action": "specific action", "why": "evidence-based reason", "difficulty": "easy|medium|hard"}
  ],
  "exercise_actions": [
    {"action": "specific action", "why": "evidence-based reason", "difficulty": "easy|medium|hard"}
  ],
  "sleep_actions": [
    {"action": "specific action", "why": "evidence-based reason", "difficulty": "easy|medium|hard"}
  ],
  "stress_actions": [
    {"action": "specific action", "why": "evidence-based reason", "difficulty": "easy|medium|hard"}
  ],
  "medical_actions": [
    {"action": "specific action", "why": "evidence-based reason", "urgency": "routine|soon|urgent"}
  ],
  "weekly_goals": [
    {"week": 1, "goal": "specific measurable goal", "metric": "how to measure success"},
    {"week": 2, "goal": "specific measurable goal", "metric": "how to measure success"},
    {"week": 3, "goal": "specific measurable goal", "metric": "how to measure success"},
    {"week": 4, "goal": "specific measurable goal", "metric": "how to measure success"}
  ]
}"""


def run(
    risk_assessment: dict[str, Any],
    current_record: dict[str, Any],
    user_profile: dict[str, Any],
    health_monitor_output: dict[str, Any],
) -> dict[str, Any]:
    """Run the Intervention Planner Agent."""
    user_message = f"""
Patient Profile:
{json.dumps(user_profile, indent=2)}

Current Lifestyle Data:
- Physical activity: {current_record.get('physical_activity_days', 'N/A')} days/week
- Sleep: {current_record.get('sleep_hours', 'N/A')} hours/night
- Smoking: {current_record.get('smoking_status', 'N/A')}
- Alcohol: {current_record.get('alcohol_units_week', 'N/A')} units/week
- Stress level: {current_record.get('stress_level', 'N/A')}/10
- Diet quality: {current_record.get('diet_quality', 'N/A')}/10

Risk Assessment:
{json.dumps(risk_assessment, indent=2)}

Health Monitor Findings:
{json.dumps(health_monitor_output.get('priority_areas', []), indent=2)}

Design a personalized 30-day prevention plan that specifically targets this patient's
highest-risk areas. Be specific, realistic, and evidence-based.
Respond with valid JSON only.
"""

    text = call_agent(SYSTEM_PROMPT, user_message, max_tokens=4096)
    return parse_json_response(text)
