
import React, { useState, useEffect } from "react";
import "../styles/SkillAssessment.css";

const API = "http://localhost:5001/api/assessment";

function SkillAssessment() {
  const [assessmentData, setAssessmentData] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Load all assessments from MySQL
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API);

        if (!response.ok) {
          throw new Error("Failed to load assessments.");
        }

        const data = await response.json();
        setAssessmentData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAssessments();
  }, []);

  // Start an assessment and fetch its questions
  const startAssessment = async (assessment) => {
    try {
      setError("");

      const response = await fetch(
        `${API}/${assessment.assessment_id}/questions`
      );

      if (!response.ok) {
        throw new Error("Unable to load assessment questions.");
      }

      const questions = await response.json();

      if (!questions.length) {
        throw new Error("No questions available for this assessment.");
      }

      setSelectedAssessment({
        ...assessment,
        questions
      });

      setCurrentQuestion(0);
      setAnswers({});
      setResult(null);
      setTimeLeft(assessment.duration_minutes * 60);
    } catch (err) {
      setError(err.message);
    }
  };

  // Select an answer
  const selectAnswer = (index) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion]: index
    }));
  };

  // Submit assessment to backend and save result in MySQL
  const finishAssessment = async () => {
    if (!selectedAssessment || result || submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      // Get logged-in user details
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      const userId = Number(
        storedUser.user_id ||
        storedUser.userId ||
        storedUser.id
      );

      if (!Number.isInteger(userId) || userId <= 0) {
        throw new Error("Please log in again. User ID not found.");
      }

      // Prepare only the answers selected by the user
      const submittedAnswers = selectedAssessment.questions
        .map((question, index) => ({
          question,
          index
        }))
        .filter((item) => answers[item.index] !== undefined)
        .map((item) => ({
          questionId: item.question.question_id,
          selectedOption: answers[item.index]
        }));

      const response = await fetch(`${API}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId,
          assessmentId: selectedAssessment.assessment_id,
          answers: submittedAnswers
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Assessment submission failed."
        );
      }

      // Display result returned by backend
      setResult({
        correct: data.correctAnswers,
        total: data.totalQuestions,
        percentage: Number(data.scorePercentage),
        attempted: data.attemptedQuestions,
        attemptId: data.attemptId
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Assessment timer
  useEffect(() => {
    if (!selectedAssessment || result || submitting) {
      return;
    }

    if (timeLeft <= 0) {
      if (timeLeft === 0) {
        finishAssessment();
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [selectedAssessment, timeLeft, result, submitting]);

  // Format timer
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Return to assessment list
  const resetAssessment = () => {
    setSelectedAssessment(null);
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
    setTimeLeft(0);
    setError("");
    setSubmitting(false);
  };

  const question = selectedAssessment?.questions[currentQuestion];

  // Loading screen
  if (loading) {
    return (
      <div className="assessment-page">
        <p>Loading assessments...</p>
      </div>
    );
  }

  // Result screen
  if (selectedAssessment && result) {
    return (
      <div className="assessment-page">
        <div className="assessment-result">
          <div className="result-icon">🏆</div>

          <span className="assessment-eyebrow">
            ASSESSMENT COMPLETED
          </span>

          <h1>Your Results</h1>
          <p>{selectedAssessment.title}</p>

          <div className="result-score-circle">
            <strong>{result.percentage}%</strong>
            <span>Overall Score</span>
          </div>

          <div className="result-stats">
            <div>
              <strong>
                {result.correct}/{result.total}
              </strong>
              <span>Correct Answers</span>
            </div>

            <div>
              <strong>
                {result.attempted}/{result.total}
              </strong>
              <span>Attempted</span>
            </div>

            <div>
              <strong>
                {result.total - result.correct}
              </strong>
              <span>Incorrect / Unanswered</span>
            </div>
          </div>

          <div className="result-feedback">
            <h3>
              {result.percentage >= 80
                ? "Excellent Performance!"
                : result.percentage >= 50
                ? "Good Effort! Keep Improving."
                : "Keep Practising!"}
            </h3>

            <p>
              {result.percentage >= 80
                ? "You have demonstrated a strong understanding of this subject."
                : result.percentage >= 50
                ? "You have a good foundation. Revise the topics you found difficult."
                : "Revisit the course lessons and strengthen your fundamentals."}
            </p>
          </div>

          <p>Attempt ID: {result.attemptId}</p>

          <div className="result-actions">
            <button
              className="assessment-primary-btn"
              onClick={resetAssessment}
            >
              Back to Assessments
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz screen
  if (selectedAssessment && question) {
    return (
      <div className="assessment-page">
        <div className="quiz-header">
          <button
            className="back-btn"
            onClick={resetAssessment}
          >
            ← Back
          </button>

          <div>
            <h2>{selectedAssessment.title}</h2>
            <span>Skill Assessment</span>
          </div>

          <div
            className={`quiz-timer ${
              timeLeft <= 60 ? "timer-warning" : ""
            }`}
          >
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>

        {error && (
          <div className="assessment-error">
            {error}
          </div>
        )}

        <div className="quiz-progress">
          <div className="quiz-progress-info">
            <span>
              Question {currentQuestion + 1} of{" "}
              {selectedAssessment.questions.length}
            </span>

            <span>
              {Object.keys(answers).length} Answered
            </span>
          </div>

          <div className="quiz-progress-track">
            <div
              className="quiz-progress-fill"
              style={{
                width: `${
                  ((currentQuestion + 1) /
                    selectedAssessment.questions.length) *
                  100
                }%`
              }}
            />
          </div>
        </div>

        <div className="quiz-layout">
          <div className="question-card">
            <div className="question-meta">
              <span>
                QUESTION{" "}
                {String(currentQuestion + 1).padStart(2, "0")}
              </span>

              <span
                className={`difficulty-tag ${
                  question.difficulty.toLowerCase()
                }`}
              >
                {question.difficulty}
              </span>
            </div>

            <h2>{question.question}</h2>

            <div className="answer-options">
              {question.options.map((option, index) => {
                const selected =
                  answers[currentQuestion] === index;

                return (
                  <button
                    key={index}
                    className={`answer-option ${
                      selected ? "selected" : ""
                    }`}
                    onClick={() => selectAnswer(index)}
                    disabled={submitting}
                  >
                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="quiz-navigation">
              <button
                className="assessment-secondary-btn"
                disabled={
                  currentQuestion === 0 || submitting
                }
                onClick={() =>
                  setCurrentQuestion((prev) => prev - 1)
                }
              >
                ← Previous
              </button>

              {currentQuestion <
              selectedAssessment.questions.length - 1 ? (
                <button
                  className="assessment-primary-btn"
                  disabled={submitting}
                  onClick={() =>
                    setCurrentQuestion((prev) => prev + 1)
                  }
                >
                  Next Question →
                </button>
              ) : (
                <button
                  className="assessment-primary-btn"
                  onClick={finishAssessment}
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Assessment"}
                </button>
              )}
            </div>
          </div>

          <div className="question-palette">
            <h3>Question Navigator</h3>
            <p>Track your progress</p>

            <div className="palette-grid">
              {selectedAssessment.questions.map(
                (item, index) => (
                  <button
                    key={item.question_id}
                    onClick={() => setCurrentQuestion(index)}
                    className={`palette-number ${
                      currentQuestion === index ? "active" : ""
                    } ${
                      answers[index] !== undefined
                        ? "answered"
                        : ""
                    }`}
                    disabled={submitting}
                  >
                    {index + 1}
                  </button>
                )
              )}
            </div>

            <div className="palette-legend">
              <span>
                <i className="legend-current" /> Current
              </span>

              <span>
                <i className="legend-answered" /> Answered
              </span>

              <span>
                <i className="legend-unanswered" /> Unanswered
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assessment listing screen
  return (
    <div className="assessment-page">
      <div className="assessment-heading">
        <div>
          <span className="assessment-eyebrow">
            TEST YOUR KNOWLEDGE
          </span>

          <h1>Skill Assessment</h1>

          <p>
            Challenge yourself, evaluate your skills and discover
            opportunities to improve.
          </p>
        </div>

        <div className="assessment-heading-icon">
          🧠
        </div>
      </div>

      {error && (
        <div className="assessment-error">
          {error}

          <button
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="assessment-overview">
        <div className="overview-card">
          <div className="overview-icon purple">📚</div>

          <div>
            <strong>{assessmentData.length}</strong>
            <span>Available Tests</span>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon blue">⏱</div>

          <div>
            <strong>15 Min</strong>
            <span>Per Assessment</span>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon orange">🎯</div>

          <div>
            <strong>Mixed</strong>
            <span>Difficulty Levels</span>
          </div>
        </div>
      </div>

      <div className="assessment-section-heading">
        <div>
          <h2>Available Assessments</h2>
          <p>Choose a subject to begin your assessment.</p>
        </div>

        <span className="assessment-count">
          {assessmentData.length} Assessments
        </span>
      </div>

      <div className="assessment-grid">
        {assessmentData.map((assessment) => (
          <div
            className="assessment-card"
            key={assessment.assessment_id}
          >
            <div className="assessment-card-top">
              <div className="assessment-subject-icon">
                {assessment.icon}
              </div>

              <span className="assessment-status">
                Available
              </span>
            </div>

            <span className="assessment-category">
              {assessment.category}
            </span>

            <h3>{assessment.title}</h3>

            <div className="assessment-card-details">
              <span>
                ❓ {assessment.total_questions} Questions
              </span>

              <span>
                ⏱ {assessment.duration_minutes} Minutes
              </span>
            </div>

            <div className="assessment-difficulty">
              <span className="difficulty-tag easy">
                Easy
              </span>

              <span className="difficulty-tag medium">
                Medium
              </span>

              <span className="difficulty-tag hard">
                Hard
              </span>
            </div>

            <button
              className="assessment-start-btn"
              onClick={() => startAssessment(assessment)}
            >
              Start Assessment <span>→</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkillAssessment;
