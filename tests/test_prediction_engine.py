import unittest

from prediction_engine import DataIntegrityError, predict_student, validate_features


BASE_INPUT = {
    "sleep_hours": 7.0,
    "study_hours_per_day": 4.0,
    "concept_understanding_score": 6,
    "improvement_rate": 10.0,
    "study_consistency_index": 6,
    "ai_dependency_score": 4,
    "ai_usage_time_minutes": 60,
    "social_media_hours": 2.0,
    "class_participation_score": 6,
    "attendance_percentage": 80.0,
}


class PredictionEngineTests(unittest.TestCase):
    def test_baseline_output_matches_documented_contract(self):
        result = predict_student(BASE_INPUT, model_path="models/no-model-here.joblib")
        self.assertIn(result.prediction, {"Slow Learner", "Average Learner", "Fast Learner"})
        self.assertGreaterEqual(result.confidence_score, 0.0)
        self.assertLessEqual(result.confidence_score, 1.0)
        self.assertTrue(result.primary_driver)
        self.assertTrue(result.recommended_action)

    def test_historical_outcome_is_rejected_before_prediction(self):
        unsafe = {**BASE_INPUT, "final_score": 92}
        with self.assertRaises(DataIntegrityError):
            validate_features(unsafe)

    def test_high_understanding_profile_is_fast(self):
        fast = {
            **BASE_INPUT,
            "sleep_hours": 8.0,
            "study_hours_per_day": 3.0,
            "concept_understanding_score": 9,
            "improvement_rate": 45.0,
            "study_consistency_index": 9,
            "ai_dependency_score": 2,
            "ai_usage_time_minutes": 30,
            "social_media_hours": 0.5,
            "class_participation_score": 9,
            "attendance_percentage": 95.0,
        }
        result = predict_student(fast, model_path="models/no-model-here.joblib")
        self.assertEqual(result.prediction, "Fast Learner")

    def test_low_understanding_after_long_study_is_slow(self):
        slow = {
            **BASE_INPUT,
            "sleep_hours": 4.5,
            "study_hours_per_day": 7.0,
            "concept_understanding_score": 3,
            "improvement_rate": -10.0,
            "study_consistency_index": 3,
            "ai_dependency_score": 8,
            "ai_usage_time_minutes": 240,
            "social_media_hours": 6.0,
            "class_participation_score": 3,
            "attendance_percentage": 50.0,
        }
        result = predict_student(slow, model_path="models/no-model-here.joblib")
        self.assertEqual(result.prediction, "Slow Learner")


if __name__ == "__main__":
    unittest.main()
