# FocusMetrics AI

A polished Streamlit frontend for a Student Prediction / Learner Type machine-learning project. It maps the dataset target as:

- `Low` -> **Slow Learner**
- `Medium` -> **Average Learner**
- `High` -> **Fast Learner**

## Start the dashboard

```powershell
python -m pip install -r requirements.txt
streamlit run app.py
```

Open the local address Streamlit prints in the terminal (normally `http://localhost:8501`).

## Connect your trained ML model

The UI works immediately with a transparent readiness baseline. To switch it to your trained scikit-learn model, save a `joblib` model or pipeline at:

```text
models/student_learner_model.joblib
```

The saved model must accept these exact ten feature names:

```text
sleep_hours
study_hours_per_day
concept_understanding_score
improvement_rate
study_consistency_index
ai_dependency_score
ai_usage_time_minutes
social_media_hours
class_participation_score
attendance_percentage
```

It must predict `Low`, `Medium`, `High` (or encoded `0`, `1`, `2`). Models exposing `predict_proba` display their own confidence; otherwise, the dashboard uses a conservative default confidence.

## Data-integrity rule

`final_score`, `last_exam_score`, `assignment_scores_avg`, and `passed` are explicitly rejected. They are historical outcomes, so allowing them would cause data leakage and make the prediction misleading.

## Verify the project

```powershell
python -m unittest discover -s tests -v
```
