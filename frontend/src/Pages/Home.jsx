import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiRequest } from "../api";
import { AuthContext } from "../Context/AuthContext";
import Navbar from "../Components/Navbar";

const SAMPLE_QUESTIONS = [
  {
    question: "Which HTTP status code means a resource was created?",
    options: [
      { key: "A", text: "200 OK" },
      { key: "B", text: "201 Created" },
      { key: "C", text: "400 Bad Request" },
      { key: "D", text: "404 Not Found" },
    ],
    correct: "B",
    explanation: "REST APIs return 201 Created after successfully saving a new record.",
  },
  {
    question: "Which React hook is used for fetching API data on mount?",
    options: [
      { key: "A", text: "useEffect" },
      { key: "B", text: "useReducer" },
      { key: "C", text: "useRef" },
      { key: "D", text: "useContext" },
    ],
    correct: "A",
    explanation: "useEffect handles side effects such as API calls and timers.",
  },
  {
    question: "Which Spring Data interface gives ready-made CRUD methods?",
    options: [
      { key: "A", text: "RestController" },
      { key: "B", text: "EntityManager" },
      { key: "C", text: "JpaRepository" },
      { key: "D", text: "WebMvcConfigurer" },
    ],
    correct: "C",
    explanation: "Extending JpaRepository automatically provides save, findAll, findById, and delete.",
  },
];

const FEATURES = [
  {
    icon: "bi-stopwatch",
    title: "Timed Practice",
    description:
      "Stay focused with a built-in countdown timer and smooth auto-submission when time is up.",
    tone: "primary",
  },
  {
    icon: "bi-shield-check",
    title: "Fair Server Grading",
    description:
      "Answers are checked securely on the backend so quiz results are always accurate and trustworthy.",
    tone: "success",
  },
  {
    icon: "bi-list-check",
    title: "Instant Answer Review",
    description:
      "See what you got right, review mistakes immediately, and filter your results after every attempt.",
    tone: "info",
  },
  {
    icon: "bi-graph-up-arrow",
    title: "Track Your Progress",
    description:
      "Monitor your personal best on every topic, review past attempts, and retake quizzes anytime.",
    tone: "warning",
  },
];

function Home() {
  const { data: user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [topics, setTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingTopics, setLoadingTopics] = useState(true);

  // Interactive mini-quiz state on the Home page
  const [sampleIndex, setSampleIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);
  const [sampleScore, setSampleScore] = useState(0);
  const [sampleDone, setSampleDone] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function loadTopics() {
      try {
        const topicsData = await apiRequest("/topics/all");
        if (!ignore) {
          setTopics(topicsData);
        }
      } catch {
        // Keep the home page usable even if backend isn't started yet
      } finally {
        if (!ignore) {
          setLoadingTopics(false);
        }
      }
    }
    loadTopics();
    return () => {
      ignore = true;
    };
  }, []);

  const currentSample = SAMPLE_QUESTIONS[sampleIndex];

  function handlePickSample(optionKey) {
    if (pickedOption) return;
    setPickedOption(optionKey);
    if (optionKey === currentSample.correct) {
      setSampleScore((prev) => prev + 1);
    }
  }

  function handleNextSample() {
    if (sampleIndex < SAMPLE_QUESTIONS.length - 1) {
      setSampleIndex((prev) => prev + 1);
      setPickedOption(null);
    } else {
      setSampleDone(true);
    }
  }

  function handleResetSample() {
    setSampleIndex(0);
    setPickedOption(null);
    setSampleScore(0);
    setSampleDone(false);
  }

  const filteredTopics = topics.filter((t) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  function handleTopicAction(topicId) {
    if (user?.role === "USER") {
      navigate(`/quiz/${topicId}`);
    } else if (user?.role === "ADMIN") {
      navigate("/admin");
    } else {
      navigate("/login");
    }
  }

  return (
    <div className="home-page">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section className="hero-section">
        <div className="container py-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="hero-badge mb-3">
                <i className="bi bi-lightning-charge-fill me-1"></i>
                Interactive Online Quiz Platform
              </span>

              <h1 className="hero-title mb-3">
                Practice Smart.
                <br />
                <span>Master Every Topic.</span>
              </h1>

              <p className="hero-subtitle mb-4">
                Sharpen your skills with timed multiple-choice quizzes, instant
                answer reviews, and personal progress tracking — built for
                smooth, distraction-free learning.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                {user ? (
                  <Link
                    to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                    className="btn btn-primary btn-lg px-4 fw-semibold"
                  >
                    <i className="bi bi-speedometer2 me-2"></i>
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn btn-primary btn-lg px-4 fw-semibold"
                    >
                      <i className="bi bi-rocket-takeoff me-2"></i>
                      Get Started Free
                    </Link>
                    <Link
                      to="/login"
                      className="btn btn-outline-primary btn-lg px-4 fw-semibold bg-white"
                    >
                      Sign In
                    </Link>
                  </>
                )}
                <a
                  href="#topics"
                  className="btn btn-link btn-lg text-decoration-none fw-semibold px-2"
                >
                  Explore Topics <i className="bi bi-arrow-down-short"></i>
                </a>
              </div>

              <div className="d-flex flex-wrap gap-4 text-muted small fw-medium">
                <span>
                  <i className="bi bi-shield-check text-success me-1"></i>
                  Server-side grading
                </span>
                <span>
                  <i className="bi bi-stopwatch text-primary me-1"></i>
                  Timed quizzes
                </span>
                <span>
                  <i className="bi bi-keyboard text-warning me-1"></i>
                  Keyboard shortcuts
                </span>
              </div>
            </div>

            {/* Interactive Mini Quiz Card */}
            <div className="col-lg-6">
              <div className="mini-quiz-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-bold text-primary small text-uppercase">
                    <i className="bi bi-controller me-1"></i>
                    Try a Quick Warm-Up
                  </span>
                  {!sampleDone && (
                    <span className="badge bg-light text-dark border">
                      Question {sampleIndex + 1} of {SAMPLE_QUESTIONS.length}
                    </span>
                  )}
                </div>

                {sampleDone ? (
                  <div className="text-center py-4">
                    <div
                      className={`score-circle ${
                        sampleScore >= 2 ? "pass" : "fail"
                      }`}
                    >
                      {sampleScore}/{SAMPLE_QUESTIONS.length}
                    </div>
                    <h4 className="fw-bold mb-1">
                      {sampleScore === 3
                        ? "Perfect Score!"
                        : sampleScore === 2
                          ? "Nice Work!"
                          : "Good Warm-Up!"}
                    </h4>
                    <p className="text-muted small mb-4">
                      {user
                        ? "Open your dashboard to take full timed quizzes."
                        : "Create a free account to take quizzes and save your progress."}
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm px-3"
                        onClick={handleResetSample}
                      >
                        <i className="bi bi-arrow-repeat me-1"></i>
                        Try Again
                      </button>
                      <Link
                        to={
                          user
                            ? user.role === "ADMIN"
                              ? "/admin"
                              : "/dashboard"
                            : "/register"
                        }
                        className="btn btn-primary btn-sm px-3"
                      >
                        {user ? "Open Dashboard" : "Create Account"}
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    <h5 className="fw-bold mb-3">{currentSample.question}</h5>

                    <div className="d-flex flex-column gap-2 mb-3">
                      {currentSample.options.map((opt) => {
                        const isPicked = pickedOption === opt.key;
                        const isRight = opt.key === currentSample.correct;
                        let extraClass = "";
                        if (pickedOption) {
                          if (isRight) extraClass = "correct";
                          else if (isPicked) extraClass = "wrong";
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`mini-option ${extraClass}`}
                            disabled={Boolean(pickedOption)}
                            onClick={() => handlePickSample(opt.key)}
                          >
                            <span className="option-key">{opt.key}</span>
                            <span className="flex-grow-1">{opt.text}</span>
                            {pickedOption && isRight && (
                              <i className="bi bi-check-circle-fill text-success"></i>
                            )}
                            {pickedOption && isPicked && !isRight && (
                              <i className="bi bi-x-circle-fill text-danger"></i>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {pickedOption && (
                      <div className="mini-feedback mb-3">
                        <strong
                          className={
                            pickedOption === currentSample.correct
                              ? "text-success"
                              : "text-danger"
                          }
                        >
                          {pickedOption === currentSample.correct
                            ? "Correct! "
                            : `Not quite — answer is ${currentSample.correct}. `}
                        </strong>
                        {currentSample.explanation}
                      </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center">
                      <span className="small text-muted">
                        Score: <strong>{sampleScore}</strong>
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm px-3"
                        disabled={!pickedOption}
                        onClick={handleNextSample}
                      >
                        {sampleIndex < SAMPLE_QUESTIONS.length - 1
                          ? "Next Question"
                          : "See Result"}
                        <i className="bi bi-arrow-right ms-1"></i>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= KEY FEATURES ================= */}
      <section className="bg-white border-bottom py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-1">Why Practice with QuizMaster?</h2>
            <p className="text-muted mb-0">
              Everything you need for focused, effective self-testing.
            </p>
          </div>

          <div className="row g-4">
            {FEATURES.map((feature) => (
              <div className="col-sm-6 col-lg-3" key={feature.title}>
                <div className="feature-card">
                  <div
                    className={`stat-icon bg-${feature.tone} bg-opacity-10 text-${feature.tone} mb-3`}
                  >
                    <i className={`bi ${feature.icon}`}></i>
                  </div>
                  <h5 className="fw-bold mb-2">{feature.title}</h5>
                  <p className="text-muted small mb-0">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= EXPLORE TOPICS ================= */}
      <section id="topics" className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <h2 className="fw-bold mb-1">Explore Topics</h2>
            <p className="text-muted mb-0">
              Choose a subject you want to practice and get started right away.
            </p>
          </div>
          {topics.length > 0 && (
            <div className="home-search">
              <i className="bi bi-search text-muted"></i>
              <input
                type="text"
                className="form-control border-0 shadow-none bg-transparent"
                placeholder="Search topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>

        {loadingTopics ? (
          <div className="text-center py-5 text-muted">
            <div className="spinner-border spinner-border-sm me-2"></div>
            Loading topics...
          </div>
        ) : filteredTopics.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center">
            <i className="bi bi-journal-text fs-1 text-muted mb-2"></i>
            <h5 className="mb-1">
              {topics.length === 0
                ? "Sign in to explore quiz topics"
                : `No topics match "${searchTerm}".`}
            </h5>
            <p className="text-muted small mb-0">
              {topics.length === 0
                ? "Make sure the backend server is running to view available subjects."
                : "Try another keyword."}
            </p>
          </div>
        ) : (
          <div className="row g-3">
            {filteredTopics.map((topic) => (
              <div className="col-md-6 col-lg-4" key={topic.id}>
                <div className="topic-card p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="topic-icon">
                      <i className="bi bi-journal-code"></i>
                    </div>
                    <h5 className="fw-bold mb-0">{topic.title}</h5>
                  </div>

                  <p className="text-muted small flex-grow-1 mb-4">
                    {topic.description}
                  </p>

                  <button
                    type="button"
                    className="btn btn-outline-primary w-100 mt-auto fw-semibold"
                    disabled={user?.role === "USER" && topic.questionCount === 0}
                    onClick={() => handleTopicAction(topic.id)}
                  >
                    {user?.role === "USER" ? (
                      <>
                        <i className="bi bi-play-fill me-1"></i>
                        {topic.questionCount > 0 ? "Start Quiz" : "Coming Soon"}
                      </>
                    ) : user?.role === "ADMIN" ? (
                      <>
                        <i className="bi bi-gear me-1"></i>
                        Manage Topic
                      </>
                    ) : (
                      <>
                        <i className="bi bi-box-arrow-in-right me-1"></i>
                        Sign In to Start
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="bg-white border-top border-bottom py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-1">How It Works</h2>
            <p className="text-muted mb-0">
              Start practicing in three simple steps.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="step-card">
                <div className="step-number">1</div>
                <h5 className="fw-bold">Create Your Account</h5>
                <p className="text-muted small mb-0">
                  Register in seconds with your name and email to save your quiz
                  history and personal bests.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="step-card">
                <div className="step-number">2</div>
                <h5 className="fw-bold">Take Timed Quizzes</h5>
                <p className="text-muted small mb-0">
                  Answer with mouse clicks or keyboard shortcuts (A–D, arrow
                  keys) and flag tricky questions to revisit.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="step-card">
                <div className="step-number">3</div>
                <h5 className="fw-bold">Review &amp; Improve</h5>
                <p className="text-muted small mb-0">
                  Get instant feedback on every answer, spot weak areas, and
                  retake quizzes whenever you want.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}
      {!user && (
        <section className="container py-5">
          <div className="cta-banner text-center">
            <h2 className="fw-bold mb-2">Ready to test your knowledge?</h2>
            <p className="mb-4 opacity-75">
              Create your free learner account and start your first quiz today.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link
                to="/register"
                className="btn btn-light btn-lg px-4 fw-semibold text-primary"
              >
                Create Free Account
              </Link>
              <Link
                to="/login"
                className="btn btn-outline-light btn-lg px-4 fw-semibold"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ================= FOOTER ================= */}
      <footer className="home-footer py-4">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="fw-semibold text-dark">
            <i className="bi bi-mortarboard-fill text-primary me-2"></i>
            QuizMaster
          </div>
          <div className="text-muted small">
            Built with React, Spring Boot &amp; MySQL
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
