import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSubmissions() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/api/submissions/all");
        setSubmissions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadSubmissions();
  }, []);

  const topics = [...new Set(submissions.map((s) => s.topicTitle))];

  const filtered = submissions.filter((s) => {
    const matchesTopic = topicFilter === "ALL" || s.topicTitle === topicFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      s.userName.toLowerCase().includes(term) ||
      s.userEmail.toLowerCase().includes(term) ||
      s.topicTitle.toLowerCase().includes(term);
    return matchesTopic && matchesSearch;
  });

  const avgScore =
    filtered.length === 0
      ? 0
      : Math.round(
          (filtered.reduce((sum, s) => sum + s.percentage, 0) / filtered.length) * 10
        ) / 10;

  const passedCount = filtered.filter((s) => s.passed).length;

  function formatDate(isoString) {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleString();
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Quiz Submissions</h2>
        <p className="text-muted mb-0">
          View scores and pass/fail results for every completed quiz.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Summary Bar */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-icon bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-file-earmark-check"></i>
            </div>
            <div>
              <div className="stat-value">{filtered.length}</div>
              <div className="stat-label">Total Attempts</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-icon bg-success bg-opacity-10 text-success">
              <i className="bi bi-check-circle"></i>
            </div>
            <div>
              <div className="stat-value">
                {filtered.length > 0
                  ? `${Math.round((passedCount * 100) / filtered.length)}%`
                  : "—"}
              </div>
              <div className="stat-label">Pass Rate (≥ 60%)</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-icon bg-warning bg-opacity-10 text-warning">
              <i className="bi bi-graph-up"></i>
            </div>
            <div>
              <div className="stat-value">
                {filtered.length > 0 ? `${avgScore}%` : "—"}
              </div>
              <div className="stat-label">Average Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search by student name, email, or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
            >
              <option value="ALL">All Topics</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border spinner-border-sm me-2"></div>
          Loading submissions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center">
          <i className="bi bi-inbox fs-1 text-muted mb-2"></i>
          <h5>No submissions found</h5>
          <p className="text-muted mb-0">
            Student quiz results will show up here as soon as a quiz is completed.
          </p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Student</th>
                  <th>Topic</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="fw-semibold">{s.userName}</div>
                      <div className="text-muted small">{s.userEmail}</div>
                    </td>
                    <td>{s.topicTitle}</td>
                    <td className="fw-semibold">
                      {s.score} / {s.totalQuestions}
                    </td>
                    <td>{s.percentage}%</td>
                    <td>
                      <span
                        className={`badge ${
                          s.passed ? "bg-success" : "bg-danger"
                        }`}
                      >
                        {s.passed ? "PASS" : "FAIL"}
                      </span>
                    </td>
                    <td className="text-muted small">
                      {formatDate(s.submittedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSubmissions;
