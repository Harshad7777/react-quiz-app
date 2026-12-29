import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { apiRequest } from "../api";
import { AuthContext } from "../Context/AuthContext";
import Navbar from "../Components/Navbar";

const SECONDS_PER_QUESTION = 30;
const OPTION_KEYS = ["A", "B", "C", "D"];

function QuizPage() {
  const { topicId } = useParams();
  const { data: user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [topic, setTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [reviewFilter, setReviewFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const answersRef = useRef(answers);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    let ignore = false;
    async function loadQuiz() {
      setLoading(true);
      setError("");
      setResult(null);
      submittedRef.current = false;
      setAnswers({});
      setFlagged({});
      setReviewFilter("ALL");
      setCurrentIndex(0);

      try {
        const [topicData, quizQuestions] = await Promise.all([
          apiRequest(`/topics/${topicId}`),
          apiRequest(`/api/questions/topic/${topicId}/quiz`),
        ]);
        if (!ignore) {
          setTopic(topicData);
          setQuestions(quizQuestions);
          setTimeLeft(quizQuestions.length * SECONDS_PER_QUESTION);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    loadQuiz();
    return () => {
      ignore = true;
    };
  }, [topicId]);

  const submitQuiz = useCallback(
    async (isAutoSubmit = false) => {
      if (submittedRef.current || questions.length === 0) return;

      const currentAnswers = answersRef.current;
      const answeredCount = Object.keys(currentAnswers).length;

      if (!isAutoSubmit && answeredCount < questions.length) {
        const unanswered = questions.length - answeredCount;
        const ok = window.confirm(
          `You have ${unanswered} unanswered ${
            unanswered === 1 ? "question" : "questions"
          }. Submit quiz anyway?`
        );
        if (!ok) return;
      }

      submittedRef.current = true;
      setSubmitting(true);
      setError("");

      const payload = {
        userId: user.id,
        topicId: Number(topicId),
        answers: Object.entries(currentAnswers).map(
          ([questionId, selectedOption]) => ({
            questionId: Number(questionId),
            selectedOption,
          })
        ),
      };

      try {
        const res = await apiRequest("/api/submissions/submit", {
          method: "POST",
          body: payload,
        });
        setResult(res);
      } catch (err) {
        submittedRef.current = false;
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [questions.length, topicId, user]
  );

  // Countdown timer — runs one clean interval while quiz is active
  useEffect(() => {
    if (loading || result || questions.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, result, questions.length]);

  // Auto-submit once when timer hits 0
  useEffect(() => {
    if (!loading && !result && questions.length > 0 && timeLeft === 0) {
      submitQuiz(true);
    }
  }, [loading, result, questions.length, timeLeft, submitQuiz]);

  // Keyboard shortcuts: A-D / 1-4 to pick option, Left/Right to navigate, F to flag
  useEffect(() => {
    if (loading || result || questions.length === 0) return;

    function handleKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const q = questions[currentIndex];
      if (!q) return;

      const upper = e.key.toUpperCase();
      if (OPTION_KEYS.includes(upper)) {
        setAnswers((prev) => ({ ...prev, [q.id]: upper }));
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        const mapped = OPTION_KEYS[Number(e.key) - 1];
        setAnswers((prev) => ({ ...prev, [q.id]: mapped }));
      } else if (e.key === "ArrowRight" && currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      } else if (upper === "F") {
        setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, result, questions, currentIndex]);

  function handleSelectOption(questionId, optionKey) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  }

  function handleClearOption(questionId) {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  }

  function handleToggleFlag(questionId) {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function handleRetake() {
    submittedRef.current = false;
    setResult(null);
    setAnswers({});
    setFlagged({});
    setReviewFilter("ALL");
    setCurrentIndex(0);
    setTimeLeft(questions.length * SECONDS_PER_QUESTION);
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const progressPercent =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;

  const filteredReview = result
    ? result.details.filter((item) => {
        if (reviewFilter === "CORRECT") return item.correct;
        if (reviewFilter === "WRONG") return !item.correct;
        return true;
      })
    : [];

  return (
    <div>
      <Navbar />

      <div className="container py-4">
        <div className="quiz-shell">
          {loading ? (
            <div className="quiz-card text-center py-5 text-muted">
              <div className="spinner-border text-primary mb-3"></div>
              <div>Loading quiz questions...</div>
            </div>
          ) : error ? (
            <div className="quiz-card text-center py-5">
              <div className="alert alert-danger mb-4">{error}</div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          ) : questions.length === 0 ? (
            <div className="quiz-card text-center py-5">
              <i className="bi bi-journal-x fs-1 text-muted mb-2"></i>
              <h4>No questions available for this topic</h4>
              <p className="text-muted mb-4">
                Ask an admin to add questions before starting this quiz.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          ) : result ? (
            /* ================= RESULT & REVIEW VIEW ================= */
            <div>
              <div className="quiz-card text-center mb-4">
                <div className={`score-circle ${result.passed ? "pass" : "fail"}`}>
                  <span>{result.percentage}%</span>
                </div>

                <h3 className="fw-bold mb-1">
                  {result.passed ? "Great Job! You Passed" : "Keep Practicing!"}
                </h3>
                <p className="text-muted mb-3">
                  {result.topicTitle} &mdash; You scored{" "}
                  <strong>
                    {result.score} out of {result.totalQuestions}
                  </strong>
                </p>

                <div className="mx-auto mb-3" style={{ maxWidth: 320 }}>
                  <div className="progress" style={{ height: 10 }}>
                    <div
                      className={`progress-bar ${
                        result.passed ? "bg-success" : "bg-danger"
                      }`}
                      style={{ width: `${result.percentage}%` }}
                    ></div>
                  </div>
                </div>

                <span
                  className={`badge fs-6 px-3 py-2 mb-4 ${
                    result.passed ? "bg-success" : "bg-danger"
                  }`}
                >
                  {result.passed ? "PASSED (≥ 60%)" : "NEEDS IMPROVEMENT (< 60%)"}
                </span>

                <div className="d-flex flex-wrap justify-content-center gap-2">
                  <button
                    type="button"
                    className="btn btn-primary px-4"
                    onClick={handleRetake}
                  >
                    <i className="bi bi-arrow-repeat me-2"></i>
                    Retake Quiz
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={() => navigate("/dashboard")}
                  >
                    <i className="bi bi-house me-2"></i>
                    Back to Dashboard
                  </button>
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">Answer Review</h5>
                <div className="btn-group btn-group-sm" role="group">
                  <button
                    type="button"
                    className={`btn ${
                      reviewFilter === "ALL" ? "btn-primary" : "btn-outline-primary"
                    }`}
                    onClick={() => setReviewFilter("ALL")}
                  >
                    All ({result.details.length})
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      reviewFilter === "CORRECT"
                        ? "btn-success"
                        : "btn-outline-success"
                    }`}
                    onClick={() => setReviewFilter("CORRECT")}
                  >
                    Correct ({result.score})
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      reviewFilter === "WRONG" ? "btn-danger" : "btn-outline-danger"
                    }`}
                    onClick={() => setReviewFilter("WRONG")}
                  >
                    Wrong ({result.totalQuestions - result.score})
                  </button>
                </div>
              </div>

              {filteredReview.length === 0 ? (
                <div className="quiz-card text-center text-muted py-4">
                  No questions in this filter.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {filteredReview.map((item) => {
                    const originalIndex = result.details.findIndex(
                      (d) => d.questionId === item.questionId
                    );
                    return (
                      <div className="quiz-card p-4" key={item.questionId}>
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                          <h6 className="fw-bold mb-0">
                            <span className="badge bg-secondary me-2">
                              Q{originalIndex + 1}
                            </span>
                            {item.questionText}
                          </h6>
                          <span
                            className={`badge flex-shrink-0 ${
                              item.correct ? "bg-success" : "bg-danger"
                            }`}
                          >
                            {item.correct
                              ? "Correct"
                              : item.selectedOption
                                ? "Wrong"
                                : "Unanswered"}
                          </span>
                        </div>

                        <div className="row g-2">
                          {OPTION_KEYS.map((key) => {
                            const isCorrect = item.correctOption === key;
                            const isSelected = item.selectedOption === key;
                            let className = "review-option bg-light";
                            if (isCorrect) className = "review-option is-correct";
                            else if (isSelected && !isCorrect)
                              className = "review-option is-wrong";

                            return (
                              <div className="col-md-6" key={key}>
                                <div className={className}>
                                  <strong>{key}.</strong> {item[`option${key}`]}
                                  {isCorrect && (
                                    <i className="bi bi-check-circle-fill float-end"></i>
                                  )}
                                  {isSelected && !isCorrect && (
                                    <i className="bi bi-x-circle-fill float-end"></i>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* ================= ACTIVE QUIZ VIEW ================= */
            <div>
              {/* Top Header */}
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <button
                    type="button"
                    className="btn btn-link text-decoration-none p-0 mb-1"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Leave this quiz? Your progress will be lost."
                        )
                      ) {
                        navigate("/dashboard");
                      }
                    }}
                  >
                    <i className="bi bi-arrow-left me-1"></i>
                    Back to Dashboard
                  </button>
                  <h4 className="fw-bold mb-0">{topic?.title}</h4>
                </div>

                <div
                  className={`timer-pill ${timeLeft <= 30 ? "warning" : ""}`}
                >
                  <i className="bi bi-stopwatch"></i>
                  <span>{formatTime(timeLeft)}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>
                    Question {currentIndex + 1} of {questions.length}
                    {flaggedCount > 0 && (
                      <span className="text-warning fw-semibold ms-2">
                        &bull; {flaggedCount} flagged
                      </span>
                    )}
                  </span>
                  <span>
                    {answeredCount} of {questions.length} answered (
                    {progressPercent}%)
                  </span>
                </div>
                <div className="progress" style={{ height: 8 }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Question Card */}
              <div className="quiz-card mb-3">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-4">
                  <h5 className="fw-bold mb-0">
                    <span className="badge bg-primary me-2">
                      Q{currentIndex + 1}
                    </span>
                    {currentQuestion.questionText}
                  </h5>

                  <button
                    type="button"
                    className={`btn btn-sm flex-shrink-0 ${
                      flagged[currentQuestion.id]
                        ? "btn-warning"
                        : "btn-outline-secondary"
                    }`}
                    onClick={() => handleToggleFlag(currentQuestion.id)}
                    title="Flag for review (shortcut: F)"
                  >
                    <i
                      className={`bi ${
                        flagged[currentQuestion.id]
                          ? "bi-flag-fill"
                          : "bi-flag"
                      } me-1`}
                    ></i>
                    {flagged[currentQuestion.id] ? "Flagged" : "Flag"}
                  </button>
                </div>

                <div className="d-flex flex-column gap-2 mb-3">
                  {OPTION_KEYS.map((key) => {
                    const selected = answers[currentQuestion.id] === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`option-card ${selected ? "selected" : ""}`}
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, key)
                        }
                      >
                        <span className="option-key">{key}</span>
                        <span>{currentQuestion[`option${key}`]}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="d-flex justify-content-between align-items-center small text-muted mb-3">
                  <span>
                    <i className="bi bi-keyboard me-1"></i>
                    Shortcuts: <strong>A–D</strong> select,{" "}
                    <strong>←/→</strong> navigate, <strong>F</strong> flag
                  </span>
                  {answers[currentQuestion.id] && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-decoration-none p-0"
                      onClick={() => handleClearOption(currentQuestion.id)}
                    >
                      Clear choice
                    </button>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((prev) => prev - 1)}
                  >
                    <i className="bi bi-chevron-left me-1"></i>
                    Previous
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      className="btn btn-primary px-4"
                      onClick={() => setCurrentIndex((prev) => prev + 1)}
                    >
                      Next
                      <i className="bi bi-chevron-right ms-1"></i>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-success px-4"
                      disabled={submitting}
                      onClick={() => submitQuiz(false)}
                    >
                      <i className="bi bi-check2-circle me-1"></i>
                      {submitting ? "Submitting..." : "Submit Quiz"}
                    </button>
                  )}
                </div>
              </div>

              {/* Question Navigator Pills */}
              <div className="card border-0 shadow-sm p-3">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <div className="d-flex flex-wrap gap-2">
                    {questions.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const isFlagged = Boolean(flagged[q.id]);
                      const isAnswered = Boolean(answers[q.id]);
                      const pillClass = isCurrent
                        ? "current"
                        : isFlagged
                          ? "flagged"
                          : isAnswered
                            ? "answered"
                            : "";
                      return (
                        <button
                          key={q.id}
                          type="button"
                          className={`q-pill ${pillClass}`}
                          onClick={() => setCurrentIndex(idx)}
                          title={
                            isFlagged
                              ? "Flagged for review"
                              : isAnswered
                                ? "Answered"
                                : "Unanswered"
                          }
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-success btn-sm"
                    disabled={submitting}
                    onClick={() => submitQuiz(false)}
                  >
                    Finish &amp; Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizPage;
