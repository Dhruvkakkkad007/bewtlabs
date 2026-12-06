"""Prediction and data-integrity logic for the FocusMetrics AI dashboard.

The module deliberately keeps outcome features out of the request contract.  It
can use a saved scikit-learn model when one is supplied, while retaining a
transparent rules-based baseline so that the interface works during UI demos.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from math import isfinite
from pathlib import Path
from typing import Any, Mapping


FEATURE_ORDER = (
    "sleep_hours",
    "study_hours_per_day",
    "concept_understanding_score",
    "improvement_rate",
    "study_consistency_index",
    "ai_dependency_score",
    "ai_usage_time_minutes",
    "social_media_hours",
    "class_participation_score",
    "attendance_percentage",
)

LEAKAGE_FEATURES = frozenset(
    {
        "final_score",
        "last_exam_score",
        "assignment_scores_avg",
        "passed",
    }
)

FEATURE_RANGES = {
    "sleep_hours": (0.0, 24.0),
    "study_hours_per_day": (0.0, 24.0),
    "concept_understanding_score": (1.0, 10.0),
    "improvement_rate": (-50.0, 100.0),
    "study_consistency_index": (1.0, 10.0),
    "ai_dependency_score": (1.0, 10.0),
    "ai_usage_time_minutes": (0.0, 720.0),
    "social_media_hours": (0.0, 24.0),
    "class_participation_score": (1.0, 10.0),
    "attendance_percentage": (0.0, 100.0),
}

DEFAULT_MODEL_PATH = Path("models/student_learner_model.joblib")


class DataIntegrityError(ValueError):
    """Raised when input would violate the no-leakage contract."""


class FeatureValidationError(ValueError):
    """Raised when one of the real-time input features is malformed."""


@dataclass(frozen=True)
class PredictionResult:
    prediction: str
    confidence_score: float
    primary_driver: str
    recommended_action: str
    model_source: str
    readiness_score: float

    def to_dict(self) -> dict[str, Any]:
        """Return the documented JSON response plus useful UI metadata."""
        return asdict(self)


def _clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return max(low, min(value, high))


def validate_features(payload: Mapping[str, Any]) -> dict[str, float]:
    """Validate exactly the ten approved real-time features.

    Outcome columns are blocked before any model or heuristic sees the data.
    """
    received = set(payload)
    blocked = received & LEAKAGE_FEATURES
    if blocked:
        columns = ", ".join(sorted(blocked))
        raise DataIntegrityError(
            f"Blocked data-leakage feature(s): {columns}. "
            "Predictions use real-time behavioral inputs only."
        )

    missing = set(FEATURE_ORDER) - received
    unexpected = received - set(FEATURE_ORDER)
    if missing:
        raise FeatureValidationError(f"Missing required feature(s): {', '.join(sorted(missing))}.")
    if unexpected:
        raise FeatureValidationError(
            f"Unexpected feature(s): {', '.join(sorted(unexpected))}. "
            "Only the approved real-time inputs are accepted."
        )

    clean: dict[str, float] = {}
    for name in FEATURE_ORDER:
        try:
            value = float(payload[name])
        except (TypeError, ValueError) as exc:
            raise FeatureValidationError(f"{name} must be numeric.") from exc

        low, high = FEATURE_RANGES[name]
        if not isfinite(value) or not low <= value <= high:
            raise FeatureValidationError(f"{name} must be between {low:g} and {high:g}.")
        clean[name] = value
    return clean


def _label_from_raw(raw_label: Any) -> str:
    label = str(raw_label).strip().lower()
    mapping = {
        "low": "Slow Learner",
        "slow": "Slow Learner",
        "slow learner": "Slow Learner",
        "0": "Slow Learner",
        "medium": "Average Learner",
        "average": "Average Learner",
        "average learner": "Average Learner",
        "1": "Average Learner",
        "high": "Fast Learner",
        "fast": "Fast Learner",
        "fast learner": "Fast Learner",
        "2": "Fast Learner",
    }
    if label not in mapping:
        raise FeatureValidationError(
            "The saved model returned an unsupported learner label. "
            "Use Low/Medium/High (or 0/1/2)."
        )
    return mapping[label]


def _sleep_readiness(hours: float) -> float:
    """Treat roughly 7-9 hours as the strongest readiness band."""
    return _clamp(1.0 - abs(hours - 8.0) / 5.0)


def _score_inputs(values: Mapping[str, float]) -> tuple[float, dict[str, float]]:
    concept = values["concept_understanding_score"] / 10.0
    consistency = values["study_consistency_index"] / 10.0
    participation = values["class_participation_score"] / 10.0
    attendance = values["attendance_percentage"] / 100.0
    improvement = _clamp((values["improvement_rate"] + 25.0) / 125.0)
    sleep = _sleep_readiness(values["sleep_hours"])
    dependency = values["ai_dependency_score"] / 10.0
    ai_time = _clamp(values["ai_usage_time_minutes"] / 360.0)
    social_media = _clamp(values["social_media_hours"] / 8.0)
    study_efficiency = _clamp(
        (values["concept_understanding_score"] / max(values["study_hours_per_day"], 1.0)) / 3.0
    )

    contributions = {
        "concept understanding": 30.0 * concept,
        "understanding per study hour": 9.0 * study_efficiency,
        "sleep readiness": 10.0 * sleep,
        "study consistency": 10.0 * consistency,
        "class participation": 7.0 * participation,
        "attendance": 7.0 * attendance,
        "improvement trend": 6.0 * improvement,
        "AI dependency": -8.0 * dependency,
        "AI usage time": -3.0 * ai_time,
        "social media distraction": -10.0 * social_media,
    }
    score = _clamp(22.0 + sum(contributions.values()), 0.0, 100.0)
    return score, contributions


def _driver_message(values: Mapping[str, float], contributions: Mapping[str, float]) -> str:
    concept = values["concept_understanding_score"]
    study = values["study_hours_per_day"]

    if concept <= 4 and study >= 5:
        return "Study time is not yet converting into dependable concept understanding."
    if concept >= 8 and study <= 4:
        return "Strong concept understanding per study hour is lifting the learner profile."
    if values["sleep_hours"] < 6:
        return "Reduced sleep readiness is likely slowing information processing."
    if values["social_media_hours"] >= 4:
        return "High social-media time is the most visible focus distraction."
    if values["ai_dependency_score"] >= 8:
        return "Elevated AI dependency may be masking independent understanding."

    strongest = max(contributions, key=lambda key: abs(contributions[key]))
    if contributions[strongest] >= 0:
        return f"{strongest.capitalize()} is the strongest positive readiness signal."
    return f"{strongest.capitalize()} is the strongest drag on the current readiness signal."


def _recommended_action(values: Mapping[str, float], label: str) -> str:
    if values["sleep_hours"] < 6:
        return "Prioritize a consistent sleep window, then use a 30-minute distraction-free recall session before increasing study time."
    if values["social_media_hours"] >= 4:
        return "Create a phone-free 45-minute focus block and move social apps outside that block before adding more study hours."
    if values["ai_dependency_score"] >= 8:
        return "Attempt each problem independently first; use AI only to check reasoning or request a hint after your own draft."
    if label == "Slow Learner":
        return "Reduce the next session to one concept, use active recall, and repeat a short quiz until understanding rises before extending study hours."
    if label == "Average Learner":
        return "Keep the routine steady and add a 10-minute teach-back or retrieval quiz after each study block to improve learning efficiency."
    return "Maintain your routine and deepen mastery with spaced retrieval, mixed practice, and a brief explanation of each concept in your own words."


def _heuristic_prediction(values: Mapping[str, float]) -> PredictionResult:
    score, contributions = _score_inputs(values)
    if score < 50:
        label = "Slow Learner"
        confidence = _clamp(0.58 + (50.0 - score) / 90.0, 0.58, 0.92)
    elif score >= 75:
        label = "Fast Learner"
        confidence = _clamp(0.58 + (score - 75.0) / 70.0, 0.58, 0.92)
    else:
        label = "Average Learner"
        confidence = _clamp(0.62 + (1.0 - abs(score - 62.5) / 12.5) * 0.18, 0.62, 0.80)

    return PredictionResult(
        prediction=label,
        confidence_score=round(confidence, 2),
        primary_driver=_driver_message(values, contributions),
        recommended_action=_recommended_action(values, label),
        model_source="FocusMetrics readiness baseline",
        readiness_score=round(score, 1),
    )


def _load_artifact(model_path: Path) -> Any | None:
    if not model_path.is_file():
        return None
    try:
        import joblib
    except ImportError as exc:
        raise RuntimeError("joblib is required to load the trained model artifact.") from exc
    return joblib.load(model_path)


def _model_prediction(values: Mapping[str, float], artifact: Any) -> PredictionResult:
    try:
        import pandas as pd
    except ImportError as exc:
        raise RuntimeError("pandas is required to use a trained model artifact.") from exc

    model = artifact.get("model", artifact.get("pipeline")) if isinstance(artifact, dict) else artifact
    if model is None or not hasattr(model, "predict"):
        raise FeatureValidationError("The saved artifact must contain a scikit-learn model or pipeline.")

    expected_order = tuple(getattr(model, "feature_names_in_", FEATURE_ORDER))
    expected_set = set(expected_order)
    blocked = expected_set & LEAKAGE_FEATURES
    if blocked:
        raise DataIntegrityError(
            "The saved model expects blocked outcome feature(s): " + ", ".join(sorted(blocked))
        )
    if expected_set != set(FEATURE_ORDER):
        raise FeatureValidationError(
            "The saved model must use exactly the ten approved real-time feature names."
        )

    frame = pd.DataFrame([[values[name] for name in expected_order]], columns=expected_order)
    label = _label_from_raw(model.predict(frame)[0])
    score, contributions = _score_inputs(values)

    confidence = 0.65
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(frame)[0]
        confidence = float(max(probabilities))

    return PredictionResult(
        prediction=label,
        confidence_score=round(_clamp(confidence, 0.0, 1.0), 2),
        primary_driver=_driver_message(values, contributions),
        recommended_action=_recommended_action(values, label),
        model_source="Saved trained model",
        readiness_score=round(score, 1),
    )


def predict_student(
    payload: Mapping[str, Any], model_path: str | Path = DEFAULT_MODEL_PATH
) -> PredictionResult:
    """Classify a learner without allowing outcome data into the prediction path."""
    values = validate_features(payload)
    artifact = _load_artifact(Path(model_path))
    if artifact is None:
        return _heuristic_prediction(values)
    return _model_prediction(values, artifact)


def get_model_status(model_path: str | Path = DEFAULT_MODEL_PATH) -> tuple[bool, str]:
    """Return a UI-safe description of the active prediction mode."""
    exists = Path(model_path).is_file()
    if exists:
        return True, "Saved trained model detected"
    return False, "Readiness baseline active - add a trained model to switch modes"
