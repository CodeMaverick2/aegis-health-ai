"""
ML inference wrapper for Aegis Health AI.
Loads trained models and provides risk prediction with feature extraction.
"""

import numpy as np
import joblib
import os
from typing import Optional


MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")


class RiskPredictor:
    def __init__(self):
        self._diabetes_model = None
        self._heart_model = None
        self._hypertension_model = None

    def _load_model(self, name: str):
        path = os.path.join(MODELS_DIR, f"{name}_model.pkl")
        if not os.path.exists(path):
            raise FileNotFoundError(
                f"Model '{name}' not found. Run: python ml/train.py"
            )
        return joblib.load(path)

    def _ensure_loaded(self):
        if self._diabetes_model is None:
            self._diabetes_model = self._load_model("diabetes")
        if self._heart_model is None:
            self._heart_model = self._load_model("heart")
        if self._hypertension_model is None:
            self._hypertension_model = self._load_model("hypertension")

    def predict(
        self,
        age: Optional[float],
        sex: Optional[str],
        bmi: Optional[float],
        blood_pressure_systolic: Optional[float],
        blood_pressure_diastolic: Optional[float],
        blood_glucose: Optional[float],
        heart_rate: Optional[float],
        physical_activity_days: Optional[int],
        sleep_hours: Optional[float],
        smoking_status: Optional[str],
        alcohol_units_week: Optional[int],
        stress_level: Optional[int],
        diet_quality: Optional[int],
        family_history_diabetes: bool,
        family_history_heart: bool,
        chest_discomfort: bool,
        shortness_of_breath: bool,
        fatigue: bool,
        dizziness: bool,
        frequent_urination: bool,
        increased_thirst: bool,
    ) -> dict[str, float]:
        self._ensure_loaded()

        # --- Normalize / impute missing values with population averages ---
        age = age or 40.0
        bmi = bmi or 25.0
        bp_sys = blood_pressure_systolic or 120.0
        bp_dia = blood_pressure_diastolic or 80.0
        glucose = blood_glucose or 95.0
        hr = heart_rate or 72.0
        activity = physical_activity_days if physical_activity_days is not None else 3
        sleep = sleep_hours or 7.0
        alcohol = alcohol_units_week if alcohol_units_week is not None else 2
        stress = stress_level or 5
        diet = diet_quality or 6
        sex_male = 1.0 if sex == "male" else 0.0
        smoking_current = 1.0 if smoking_status == "current" else 0.0
        fam_diab = float(family_history_diabetes)
        fam_heart = float(family_history_heart)
        diabetes_proxy = 1.0 if glucose > 125 else 0.0

        # Symptom penalties — bump risk if severe symptoms present
        symptom_diabetes_boost = 0.05 * sum([frequent_urination, increased_thirst])
        symptom_heart_boost = 0.07 * sum([chest_discomfort, shortness_of_breath, dizziness])
        symptom_hyp_boost = 0.04 * sum([dizziness, fatigue])

        # Feature vectors
        X_diab = np.array([[age, bmi, glucose, bp_dia, activity,
                            fam_diab, stress, sleep, smoking_current]])
        X_heart = np.array([[age, sex_male, bmi, bp_sys, bp_dia, 200.0,
                             (220 - age) * 0.85, activity, smoking_current,
                             fam_heart, stress, diabetes_proxy]])
        X_hyp = np.array([[age, bmi, activity, smoking_current, alcohol, stress,
                           diet, fam_heart, sleep, diabetes_proxy]])

        diabetes_risk = float(
            np.clip(
                self._diabetes_model.predict_proba(X_diab)[0][1] + symptom_diabetes_boost,
                0.0, 1.0,
            )
        )
        heart_risk = float(
            np.clip(
                self._heart_model.predict_proba(X_heart)[0][1] + symptom_heart_boost,
                0.0, 1.0,
            )
        )
        hypertension_risk = float(
            np.clip(
                self._hypertension_model.predict_proba(X_hyp)[0][1] + symptom_hyp_boost,
                0.0, 1.0,
            )
        )
        overall_risk = float(
            np.clip(
                0.4 * diabetes_risk + 0.35 * heart_risk + 0.25 * hypertension_risk,
                0.0, 1.0,
            )
        )

        return {
            "diabetes_risk": round(diabetes_risk, 4),
            "heart_risk": round(heart_risk, 4),
            "hypertension_risk": round(hypertension_risk, 4),
            "overall_risk": round(overall_risk, 4),
        }

    def get_risk_level(self, overall_risk: float) -> str:
        if overall_risk < 0.25:
            return "low"
        elif overall_risk < 0.50:
            return "moderate"
        elif overall_risk < 0.70:
            return "high"
        return "critical"


# Singleton instance
predictor = RiskPredictor()
