"""FocusMetrics AI - Streamlit interface for student learner-type prediction."""

from __future__ import annotations

import json

import streamlit as st

from prediction_engine import (
    DataIntegrityError,
    FeatureValidationError,
    get_model_status,
    predict_student,
)


st.set_page_config(
    page_title="FocusMetrics AI | Student Prediction",
    page_icon="FM",
    layout="wide",
    initial_sidebar_state="collapsed",
)


def inject_styles() -> None:
    st.markdown(
        """
        <style>
            @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');

            :root {
                --navy: #132238;
                --ink: #23334a;
                --muted: #64748b;
                --paper: #f6f3ed;
                --card: #fffdf9;
                --line: #ded8cc;
                --gold: #bf8b2c;
                --green: #28735a;
                --blue: #315f8c;
                --red: #a64842;
            }
            .stApp {
                background: var(--paper);
                color: var(--ink);
                font-family: 'DM Sans', sans-serif;
            }
            .block-container { max-width: 1220px; padding-top: 2.25rem; padding-bottom: 3.5rem; }
            #MainMenu, footer, header { visibility: hidden; }
            .fm-kicker {
                color: var(--gold); font-size: .76rem; font-weight: 700; letter-spacing: .14em;
                text-transform: uppercase; margin-bottom: .45rem;
            }
            .fm-title {
                color: var(--navy); font-family: 'Playfair Display', Georgia, serif;
                font-size: clamp(2.25rem, 4vw, 3.65rem); font-weight: 700; line-height: 1.04; margin: 0;
            }
            .fm-subtitle { color: var(--muted); font-size: 1.02rem; line-height: 1.6; margin-top: .7rem; max-width: 720px; }
            .fm-rule { height: 1px; background: var(--line); margin: 1.8rem 0 1.3rem; }
            .fm-section { color: var(--navy); font-family: 'Playfair Display', Georgia, serif; font-size: 1.4rem; margin: 0 0 .15rem; }
            .fm-caption { color: var(--muted); font-size: .88rem; margin-bottom: 1rem; }
            .fm-result {
                border: 1px solid var(--line); border-top: 5px solid var(--result-color);
                border-radius: 4px; background: var(--card); padding: 1.65rem 1.55rem;
                min-height: 310px; box-shadow: 0 7px 18px rgba(19,34,56,.045);
            }
            .fm-result-label { color: var(--muted); font-size: .72rem; font-weight: 700; letter-spacing: .11em; text-transform: uppercase; }
            .fm-result-title { color: var(--navy); font-family: 'Playfair Display', Georgia, serif; font-size: 2.15rem; line-height: 1.08; margin: .4rem 0 .2rem; }
            .fm-result-note { color: var(--muted); font-size: .84rem; margin: 0 0 1.25rem; }
            .fm-detail-label { color: var(--muted); font-size: .69rem; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; margin-top: 1.15rem; }
            .fm-detail-text { color: var(--ink); font-size: .96rem; line-height: 1.55; margin: .3rem 0 0; }
            [data-testid="stForm"] {
                border: 1px solid var(--line); border-radius: 4px; background: var(--card); padding: 1.4rem 1.35rem .85rem;
                box-shadow: 0 7px 18px rgba(19,34,56,.035);
            }
            [data-testid="stForm"] h3 { color: var(--navy); font-family: 'Playfair Display', Georgia, serif; font-size: 1.22rem; margin: .2rem 0 .1rem; }
            [data-testid="stForm"] hr { border-color: var(--line); margin: 1.05rem 0; }
            [data-testid="stNumberInput"] label, [data-testid="stSlider"] label { color: var(--ink); font-weight: 600; font-size: .9rem; }
            [data-testid="stButton"] button, [data-testid="stFormSubmitButton"] button {
                background: var(--navy); border: 1px solid var(--navy); border-radius: 3px; color: #fffdf9;
                font-family: 'DM Sans', sans-serif; font-weight: 700; padding: .58rem 1rem;
            }
            [data-testid="stButton"] button:hover, [data-testid="stFormSubmitButton"] button:hover { background: #25415f; border-color: #25415f; color: #fff; }
            [data-testid="stMetric"] { background: var(--card); border: 1px solid var(--line); border-radius: 4px; padding: .8rem 1rem; }
            [data-testid="stMetricLabel"] { color: var(--muted); }
            .fm-empty { border: 1px dashed #c9bfae; border-radius: 4px; padding: 2.8rem 1.5rem; background: rgba(255,253,249,.62); color: var(--muted); text-align: center; }
            .fm-chip { display: inline-block; background: #edf3ef; color: var(--green); border: 1px solid #c5dbcd; border-radius: 999px; padding: .25rem .6rem; font-size: .76rem; font-weight: 700; }
            .fm-warning { border-left: 3px solid var(--gold); background: #fff8e9; color: #624b1e; padding: .8rem 1rem; font-size: .88rem; line-height: 1.45; }
            @media (max-width: 768px) { .block-container { padding-top: 1.25rem; } .fm-title { font-size: 2.45rem; } }
        </style>
        """,
        unsafe_allow_html=True,
    )


def result_color(prediction: str) -> str:
    return {
        "Slow Learner": "#a64842",
        "Average Learner": "#bf8b2c",
        "Fast Learner": "#28735a",
    }[prediction]


def render_header(model_loaded: bool, status: str) -> None:
    status_class = "fm-chip" if model_loaded else "fm-warning"
    st.markdown('<p class="fm-kicker">FocusMetrics AI  /  Student Prediction</p>', unsafe_allow_html=True)
    st.markdown('<h1 class="fm-title">See the learning pattern<br>behind the study hours.</h1>', unsafe_allow_html=True)
    st.markdown(
        '<p class="fm-subtitle">A focused, real-time learner-profile dashboard built around study habits, readiness, and learning environment - never historical outcomes.</p>',
        unsafe_allow_html=True,
    )
    st.markdown(f'<span class="{status_class}">{status}</span>', unsafe_allow_html=True)
    st.markdown('<div class="fm-rule"></div>', unsafe_allow_html=True)


def build_input_form() -> tuple[bool, dict[str, float]]:
    with st.form("student_metrics"):
        st.markdown("<h3>Biological & core learning inputs</h3>", unsafe_allow_html=True)
        st.markdown('<p class="fm-caption">Use recent, honest observations. Scores on a 1-10 scale may come from self-rating or a short quiz.</p>', unsafe_allow_html=True)
        left, right = st.columns(2, gap="large")
        with left:
            sleep_hours = st.number_input("Sleep last night (hours)", min_value=0.0, max_value=24.0, value=7.0, step=0.5, help="Total hours of sleep from the previous night.")
            study_hours = st.number_input("Focused study today (hours)", min_value=0.0, max_value=24.0, value=4.0, step=0.5, help="Uninterrupted time spent studying.")
            concept_score = st.slider("Concept understanding", min_value=1, max_value=10, value=6, help="How well were the concepts understood after study?")
        with right:
            improvement_rate = st.number_input("Improvement rate (%)", min_value=-50.0, max_value=100.0, value=10.0, step=1.0, help="Recent acceleration or decline in learning efficiency.")
            consistency = st.slider("Study consistency", min_value=1, max_value=10, value=6, help="How stable is the study routine across recent days?")

        st.markdown("<hr>", unsafe_allow_html=True)
        st.markdown("<h3>Tech & environmental context</h3>", unsafe_allow_html=True)
        st.markdown('<p class="fm-caption">These signals add context - they are not treated as academic outcomes.</p>', unsafe_allow_html=True)
        left, right = st.columns(2, gap="large")
        with left:
            ai_dependency = st.slider("AI dependency", min_value=1, max_value=10, value=4, help="Reliance on AI tools to complete work rather than support understanding.")
            ai_minutes = st.number_input("Active AI usage (minutes)", min_value=0, max_value=720, value=60, step=15, help="Minutes actively prompting or using AI study tools.")
            social_hours = st.number_input("Social media today (hours)", min_value=0.0, max_value=24.0, value=2.0, step=0.5)
        with right:
            participation = st.slider("Class participation", min_value=1, max_value=10, value=6, help="Engagement level during formal lectures.")
            attendance = st.number_input("Attendance (%)", min_value=0.0, max_value=100.0, value=80.0, step=1.0)

        st.markdown("<hr>", unsafe_allow_html=True)
        submitted = st.form_submit_button("Analyze learner profile", use_container_width=True)

    payload = {
        "sleep_hours": sleep_hours,
        "study_hours_per_day": study_hours,
        "concept_understanding_score": concept_score,
        "improvement_rate": improvement_rate,
        "study_consistency_index": consistency,
        "ai_dependency_score": ai_dependency,
        "ai_usage_time_minutes": ai_minutes,
        "social_media_hours": social_hours,
        "class_participation_score": participation,
        "attendance_percentage": attendance,
    }
    return submitted, payload


def render_result() -> None:
    result = st.session_state.get("prediction_result")
    payload = st.session_state.get("submitted_payload")
    if result is None:
        st.markdown(
            '<div class="fm-empty"><strong>Your learner profile will appear here.</strong><br><br>Complete the inputs and select <em>Analyze learner profile</em> to receive a focused recommendation.</div>',
            unsafe_allow_html=True,
        )
        return

    color = result_color(result.prediction)
    st.markdown(
        f'''<div class="fm-result" style="--result-color:{color}">
            <div class="fm-result-label">Predicted learner profile</div>
            <div class="fm-result-title">{result.prediction}</div>
            <p class="fm-result-note">Source: {result.model_source}</p>
            <div class="fm-detail-label">Primary driver</div>
            <p class="fm-detail-text">{result.primary_driver}</p>
            <div class="fm-detail-label">Recommended next move</div>
            <p class="fm-detail-text">{result.recommended_action}</p>
        </div>''',
        unsafe_allow_html=True,
    )
    st.write("")
    metrics = st.columns(2)
    metrics[0].metric("Confidence", f"{result.confidence_score:.0%}")
    metrics[1].metric("Readiness index", f"{result.readiness_score:.0f}/100")
    st.progress(result.confidence_score, text="Prediction confidence")

    tab_summary, tab_signals, tab_json = st.tabs(["Interpretation", "Signals", "JSON response"])
    with tab_summary:
        st.markdown(
            "This prediction is a current learning-flow signal, not a permanent label. Repeat it after a meaningful change in sleep, focus, or study routine."
        )
        st.markdown(
            "<div class='fm-warning'><strong>Fair-use note:</strong> Use the result to guide study habits, not to judge ability, make admissions decisions, or replace educator support.</div>",
            unsafe_allow_html=True,
        )
    with tab_signals:
        signal_rows = [
            {"Signal": "Sleep", "Value": f"{payload['sleep_hours']:.1f} h"},
            {"Signal": "Focused study", "Value": f"{payload['study_hours_per_day']:.1f} h"},
            {"Signal": "Concept understanding", "Value": f"{payload['concept_understanding_score']:.0f}/10"},
            {"Signal": "Study consistency", "Value": f"{payload['study_consistency_index']:.0f}/10"},
            {"Signal": "Attendance", "Value": f"{payload['attendance_percentage']:.0f}%"},
        ]
        st.dataframe(signal_rows, hide_index=True, use_container_width=True)
    with tab_json:
        response = {
            "prediction": result.prediction,
            "confidence_score": result.confidence_score,
            "primary_driver": result.primary_driver,
            "recommended_action": result.recommended_action,
        }
        st.code(json.dumps(response, indent=2), language="json")


def main() -> None:
    inject_styles()
    model_loaded, status = get_model_status()
    render_header(model_loaded, status)

    form_col, result_col = st.columns([1.13, 0.87], gap="large")
    with form_col:
        submitted, payload = build_input_form()
        if submitted:
            try:
                st.session_state["prediction_result"] = predict_student(payload)
                st.session_state["submitted_payload"] = payload
            except (DataIntegrityError, FeatureValidationError, RuntimeError) as exc:
                st.error(str(exc))
    with result_col:
        st.markdown('<p class="fm-section">Learning snapshot</p>', unsafe_allow_html=True)
        st.markdown('<p class="fm-caption">A clear view of the factors shaping the current session.</p>', unsafe_allow_html=True)
        render_result()

    st.markdown('<div class="fm-rule"></div>', unsafe_allow_html=True)
    with st.expander("Data integrity safeguards"):
        st.markdown(
            "The application accepts only the 10 approved real-time features. It explicitly blocks **final_score**, **last_exam_score**, **assignment_scores_avg**, and **passed** so that no historical outcome can leak into a prediction."
        )


if __name__ == "__main__":
    main()
