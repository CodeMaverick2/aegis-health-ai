"""
Train ML models for Aegis Health AI.
Generates synthetic training data based on clinical research distributions
and trains Gradient Boosting classifiers for each disease.

Run: python ml/train.py
"""

import numpy as np
import joblib
import os
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)

RANDOM_STATE = 42
N_SAMPLES = 10000


def generate_diabetes_data(n: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Generate synthetic diabetes training data based on Pima Indians Diabetes
    dataset statistics and clinical guidelines (ADA 2023).

    Features:
        0: age (years)
        1: bmi
        2: blood_glucose (mg/dL, fasting)
        3: blood_pressure_diastolic (mmHg)
        4: physical_activity_days (0-7)
        5: family_history (0/1)
        6: stress_level (1-10)
        7: sleep_hours
        8: smoking_current (0/1)
    """
    rng = np.random.default_rng(RANDOM_STATE)

    age = rng.normal(40, 15, n).clip(18, 90)
    bmi = rng.normal(28, 6, n).clip(15, 50)
    glucose = rng.normal(105, 28, n).clip(60, 300)
    bp_diastolic = rng.normal(75, 12, n).clip(40, 120)
    activity = rng.integers(0, 8, n).astype(float)
    family_history = rng.binomial(1, 0.3, n).astype(float)
    stress = rng.integers(1, 11, n).astype(float)
    sleep = rng.normal(7, 1.5, n).clip(3, 12)
    smoking = rng.binomial(1, 0.2, n).astype(float)

    X = np.column_stack([age, bmi, glucose, bp_diastolic, activity,
                         family_history, stress, sleep, smoking])

    # Risk probability based on clinical risk factors
    log_odds = (
        -8.0
        + 0.04 * age
        + 0.10 * bmi
        + 0.04 * glucose
        + 0.02 * bp_diastolic
        - 0.15 * activity
        + 0.8 * family_history
        + 0.08 * stress
        - 0.12 * sleep
        + 0.4 * smoking
    )
    prob = 1 / (1 + np.exp(-log_odds))
    y = rng.binomial(1, prob, n)
    return X, y


def generate_heart_disease_data(n: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Generate synthetic heart disease training data based on Cleveland Heart
    Disease dataset statistics and AHA/ACC 2019 guidelines.

    Features:
        0: age
        1: sex (1=male, 0=female)
        2: bmi
        3: blood_pressure_systolic (mmHg)
        4: blood_pressure_diastolic (mmHg)
        5: cholesterol_total (mg/dL)
        6: heart_rate_max
        7: physical_activity_days
        8: smoking_current
        9: family_history
        10: stress_level
        11: diabetes_diagnosed (0/1)
    """
    rng = np.random.default_rng(RANDOM_STATE + 1)

    age = rng.normal(52, 12, n).clip(25, 85)
    sex = rng.binomial(1, 0.55, n).astype(float)
    bmi = rng.normal(28, 6, n).clip(15, 50)
    bp_sys = rng.normal(125, 20, n).clip(80, 220)
    bp_dia = rng.normal(80, 12, n).clip(50, 130)
    cholesterol = rng.normal(210, 45, n).clip(120, 400)
    hr_max = (220 - age + rng.normal(0, 15, n)).clip(80, 210)
    activity = rng.integers(0, 8, n).astype(float)
    smoking = rng.binomial(1, 0.22, n).astype(float)
    family_history = rng.binomial(1, 0.28, n).astype(float)
    stress = rng.integers(1, 11, n).astype(float)
    diabetes = rng.binomial(1, 0.12, n).astype(float)

    X = np.column_stack([age, sex, bmi, bp_sys, bp_dia, cholesterol,
                         hr_max, activity, smoking, family_history, stress, diabetes])

    log_odds = (
        -9.5
        + 0.06 * age
        + 0.5 * sex
        + 0.07 * bmi
        + 0.03 * bp_sys
        + 0.02 * bp_dia
        + 0.02 * cholesterol
        - 0.01 * hr_max
        - 0.2 * activity
        + 0.7 * smoking
        + 0.9 * family_history
        + 0.06 * stress
        + 0.6 * diabetes
    )
    prob = 1 / (1 + np.exp(-log_odds))
    y = rng.binomial(1, prob, n)
    return X, y


def generate_hypertension_data(n: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Generate synthetic hypertension data based on JNC 8 / ACC/AHA 2017 guidelines.

    Features:
        0: age
        1: bmi
        2: physical_activity_days
        3: smoking_current
        4: alcohol_units_week
        5: stress_level
        6: salt_intake_proxy (diet_quality inverted, 1-10)
        7: family_history
        8: sleep_hours
        9: diabetes_diagnosed
    """
    rng = np.random.default_rng(RANDOM_STATE + 2)

    age = rng.normal(45, 15, n).clip(18, 90)
    bmi = rng.normal(27, 6, n).clip(15, 50)
    activity = rng.integers(0, 8, n).astype(float)
    smoking = rng.binomial(1, 0.2, n).astype(float)
    alcohol = rng.integers(0, 21, n).astype(float)
    stress = rng.integers(1, 11, n).astype(float)
    diet_quality = rng.integers(1, 11, n).astype(float)
    family_history = rng.binomial(1, 0.35, n).astype(float)
    sleep = rng.normal(7, 1.5, n).clip(3, 12)
    diabetes = rng.binomial(1, 0.12, n).astype(float)

    X = np.column_stack([age, bmi, activity, smoking, alcohol, stress,
                         diet_quality, family_history, sleep, diabetes])

    log_odds = (
        -7.0
        + 0.05 * age
        + 0.12 * bmi
        - 0.18 * activity
        + 0.5 * smoking
        + 0.08 * alcohol
        + 0.1 * stress
        - 0.1 * diet_quality
        + 0.9 * family_history
        - 0.1 * sleep
        + 0.5 * diabetes
    )
    prob = 1 / (1 + np.exp(-log_odds))
    y = rng.binomial(1, prob, n)
    return X, y


def train_and_save(name: str, X: np.ndarray, y: np.ndarray, model) -> None:
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", model),
    ])

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]
    auc = roc_auc_score(y_test, y_prob)

    print(f"\n{'='*50}")
    print(f"  {name.upper()} MODEL")
    print(f"{'='*50}")
    print(f"  AUC-ROC: {auc:.4f}")
    print(f"  Class distribution — train: {y_train.mean():.2%} positive")
    print(classification_report(y_test, y_pred, target_names=["Negative", "Positive"]))

    path = os.path.join(MODELS_DIR, f"{name}_model.pkl")
    joblib.dump(pipeline, path)
    print(f"  Saved → {path}")


if __name__ == "__main__":
    print("Training Aegis Health AI models...")

    X_diab, y_diab = generate_diabetes_data(N_SAMPLES)
    train_and_save(
        "diabetes",
        X_diab,
        y_diab,
        GradientBoostingClassifier(n_estimators=200, max_depth=4, learning_rate=0.05,
                                   random_state=RANDOM_STATE),
    )

    X_heart, y_heart = generate_heart_disease_data(N_SAMPLES)
    train_and_save(
        "heart",
        X_heart,
        y_heart,
        RandomForestClassifier(n_estimators=200, max_depth=8, random_state=RANDOM_STATE,
                               class_weight="balanced"),
    )

    X_hyp, y_hyp = generate_hypertension_data(N_SAMPLES)
    train_and_save(
        "hypertension",
        X_hyp,
        y_hyp,
        LogisticRegression(max_iter=1000, random_state=RANDOM_STATE, class_weight="balanced"),
    )

    print("\nAll models trained and saved successfully.")
