import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../api";
import { AuthContext } from "../Context/AuthContext";
import Navbar from "../Components/Navbar";

function getLearnerLevel(totalAttempts, averageScore) {
  if (totalAttempts >= 8 && averageScore >= 80) {
    return { label: "Quiz Master", icon: "bi-award-fill", color: "warning" };
  }
  if (totalAttempts >= 4 && averageScore >= 65) {
    return { label: "Quiz Pro", icon: "bi-star-fill", color: "primary" };
  }
  if (totalAttempts >= 1) {
    return { label: "Explorer", icon: "bi-compass-fill", color: "info" };
  }
  return { label: "Starter", icon: "bi-lightning-fill", color: "secondary" };
}

function UserDashboard() {
  const { data: user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("quizzes");
  const [topics, setTopics] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadData() {
      if (!user?.id) return;
      setLoading(true);
      setError("");
      try {
        const [topicsData, historyData] = await Promise.all([
          apiRequest("/topics/all"),
          apiRequest(`/api/submissions/user/${user.id}`),
        ]);
        if (!ignore) {
          setTopics(topicsData);
          setHistory(historyData);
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
    loadData();
    return () => {
      ignore = true;
    };
  }, [user?.id]);

  const totalAttempts = history.length;
  const averageScore =
    totalAttempts === 0
      ? 0
      : Math.round(
          (history.reduce((sum, h) => sum + h.percentage, 0) / totalAttempts) * 10
        ) / 10;
  const bestScore =
    totalAttempts === 0 ? 0 : Math.max(...history.map((h) => h.percentage));
  const latestAttempt = history[0] || null;
  const level = getLearnerLevel(totalAttempts, averageScore);

  // Best score per topic so each topic card shows the user's personal best
  const bestByTopic = history.reduce((map, h) => {
    if (map[h.topicId] === undefined || h.percentage > map[h.topicId]) {
      map[h.topicId] = h.percentage;
    }
    return map;
  }, {});

  const filteredTopics = topics.filter((topic) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      topic.title.toLowerCase().includes(q) ||
      topic.description.toLowerCase().includes(q)
    );
  });

  function formatDate(isoString) {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleString();
  }

  return (
    <div>
      <Navbar />

      <div className="container py-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="fw-bold mb-0">
                Welcome back, {user?.name || "Learner"}!
              </h2>
              <span
                className={`badge rounded-pill text-bg-${level.color} px-3 py-2`}
              >
                <i className={`bi ${level.icon} me-1`}></i>
                {level.label}
              </span>
            </div>
            <p className="text-muted mb-0 mt-1">
              Pick a quiz topic, beat your best score, and track your growth.
            </p>
          </div>

          {latestAttempt && (
            <button
              type="button"
              className="btn btn-outline-primary btn-sm px-3"
              onClick={() => navigate(`/quiz/${latestAttempt.topicId}`)}
            >
              <i className="bi bi-arrow-repeat me-1"></i>
              Retry {latestAttempt.topicTitle} ({latestAttempt.percentage}%)
            </button>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {/* Quick Stats */}
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-lg-3">
            <div className="stat-card">
              <div className="stat-icon bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-journal-text"></i>
              </div>
              <div>
                <div className="stat-value">{topics.length}</div>
                <div className="stat-label">Available Topics</div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="stat-card">
              <div className="stat-icon bg-info bg-opacity-10 text-info">
                <i className="bi bi-clock-history"></i>
              </div>
              <div>
                <div className="stat-value">{totalAttempts}</div>
                <div className="stat-label">Quizzes Taken</div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="stat-card">
              <div className="stat-icon bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-graph-up-arrow"></i>
              </div>
              <div>
                <div className="stat-value">
                  {totalAttempts > 0 ? `${averageScore}%` : "—"}
                </div>
                <div className="stat-label">Average Score</div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="stat-card">
              <div className="stat-icon bg-success bg-opacity-10 text-success">
                <i className="bi bi-trophy"></i>
              </div>
              <div>
                <div className="stat-value">
                  {totalAttempts > 0 ? `${bestScore}%` : "—"}
                </div>
                <div className="stat-label">Best Score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Section Tabs + Search */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <ul className="nav nav-pills gap-2">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === "quizzes" ? "active" : "bg-white border text-dark"}`}
                onClick={() => setActiveTab("quizzes")}
              >
                <i className="bi bi-play-circle me-2"></i>
                Available Quizzes
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === "history" ? "active" : "bg-white border text-dark"}`}
                onClick={() => setActiveTab("history")}
              >
                <i className="bi bi-clock-history me-2"></i>
                My Attempts ({history.length})
              </button>
            </li>
          </ul>

          {activeTab === "quizzes" && topics.length > 0 && (
            <div className="home-search">
              <i className="bi bi-search text-muted"></i>
              <input
                type="text"
                className="form-control border-0 shadow-none bg-transparent"
                placeholder="Search quizzes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-5 text-muted">
            <div className="spinner-border spinner-border-sm me-2"></div>
            Loading your dashboard...
          </div>
        ) : activeTab === "quizzes" ? (
          filteredTopics.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center">
              <i className="bi bi-journal-x fs-1 text-muted mb-2"></i>
              <h5>
                {topics.length === 0
                  ? "No quiz topics available yet"
                  : `No topics match "${search}"`}
              </h5>
              <p className="text-muted mb-0">
                {topics.length === 0
                  ? "Please check back once an admin adds quiz topics."
                  : "Try a different search keyword."}
              </p>
            </div>
          ) : (
            <div className="row g-3">
              {filteredTopics.map((topic) => {
                const hasQuestions = topic.questionCount > 0;
                const personalBest = bestByTopic[topic.id];
                return (
                  <div className="col-md-6 col-lg-4" key={topic.id}>
                    <div className="topic-card p-4">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 className="fw-bold mb-0">{topic.title}</h5>
                        <span className="topic-badge">
                          {topic.questionCount}{" "}
                          {topic.questionCount === 1 ? "Q" : "Qs"}
                        </span>
                      </div>

                      <p className="text-muted small flex-grow-1 mb-3">
                        {topic.description}
                      </p>

                      {personalBest !== undefined && (
                        <div className="mb-3">
                          <div className="d-flex justify-content-between small mb-1">
                            <span className="text-muted">Personal Best</span>
                            <span
                              className={`fw-bold ${
                                personalBest >= 60
                                  ? "text-success"
                                  : "text-danger"
                              }`}
                            >
                              {personalBest}%
                            </span>
                          </div>
                          <div className="progress" style={{ height: 6 }}>
                            <div
                              className={`progress-bar ${
                                personalBest >= 60 ? "bg-success" : "bg-danger"
                              }`}
                              style={{ width: `${personalBest}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      <div className="d-flex justify-content-between align-items-center text-muted small mb-3">
                        <span>
                          <i className="bi bi-stopwatch me-1"></i>
                          {hasQuestions
                            ? `~${Math.max(1, Math.ceil((topic.questionCount * 30) / 60))} min`
                            : "Coming soon"}
                        </span>
                        <span>Pass mark: 60%</span>
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary w-100 mt-auto fw-semibold"
                        disabled={!hasQuestions}
                        onClick={() => navigate(`/quiz/${topic.id}`)}
                      >
                        <i className="bi bi-play-fill me-1"></i>
                        {!hasQuestions
                          ? "No Questions Yet"
                          : personalBest !== undefined
                            ? "Retake Quiz"
                            : "Start Quiz"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : history.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center">
            <i className="bi bi-clock-history fs-1 text-muted mb-2"></i>
            <h5>No attempts yet</h5>
            <p className="text-muted mb-3">
              Start your first quiz to see your scores and progress here.
            </p>
            <button
              type="button"
              className="btn btn-primary mx-auto"
              onClick={() => setActiveTab("quizzes")}
            >
              Browse Quizzes
            </button>
          </div>
        ) : (
          <div className="card border-0 shadow-sm overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Topic</th>
                    <th>Score</th>
                    <th style={{ minWidth: 160 }}>Progress</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.topicTitle}</td>
                      <td>
                        {item.score} / {item.totalQuestions}
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="progress flex-grow-1"
                            style={{ height: 7 }}
                          >
                            <div
                              className={`progress-bar ${
                                item.passed ? "bg-success" : "bg-danger"
                              }`}
                              style={{ width: `${item.percentage}%` }}
                            ></div>
                          </div>
                          <span className="small fw-semibold">
                            {item.percentage}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.passed ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {item.passed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                      <td className="text-muted small">
                        {formatDate(item.submittedAt)}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => navigate(`/quiz/${item.topicId}`)}
                        >
                          Retake
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
