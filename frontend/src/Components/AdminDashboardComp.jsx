import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function AdminDashboardComp({ onManageQuestions }) {
  const [topics, setTopics] = useState([]);
  const [stats, setStats] = useState({
    totalTopics: 0,
    totalQuestions: 0,
    totalUsers: 0,
    totalSubmissions: 0,
    averagePercentage: 0,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadDashboardData() {
    setLoading(true);
    try {
      const [topicsData, statsData] = await Promise.all([
        apiRequest("/topics/all"),
        apiRequest("/api/submissions/stats"),
      ]);
      setTopics(topicsData);
      setStats(statsData);
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;
    async function init() {
      setLoading(true);
      try {
        const [topicsData, statsData] = await Promise.all([
          apiRequest("/topics/all"),
          apiRequest("/api/submissions/stats"),
        ]);
        if (!ignore) {
          setTopics(topicsData);
          setStats(statsData);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({ type: "danger", text: err.message });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, []);

  function openCreateModal() {
    setEditingTopic(null);
    setTitle("");
    setDescription("");
    setFeedback({ type: "", text: "" });
    setIsOpen(true);
  }

  function openEditModal(topic) {
    setEditingTopic(topic);
    setTitle(topic.title);
    setDescription(topic.description);
    setFeedback({ type: "", text: "" });
    setIsOpen(true);
  }

  async function handleSaveTopic(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });

    try {
      if (editingTopic) {
        await apiRequest(`/topics/update/${editingTopic.id}`, {
          method: "PUT",
          body: { title: title.trim(), description: description.trim() },
        });
        setFeedback({ type: "success", text: "Topic updated successfully." });
      } else {
        await apiRequest("/topics/add", {
          method: "POST",
          body: { title: title.trim(), description: description.trim() },
        });
        setFeedback({ type: "success", text: "Topic created successfully." });
      }

      setIsOpen(false);
      await loadDashboardData();
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTopic(topic) {
    const confirmed = window.confirm(
      `Delete "${topic.title}"? This will also delete its questions and submissions.`
    );
    if (!confirmed) return;

    try {
      await apiRequest(`/topics/delete/${topic.id}`, { method: "DELETE" });
      setFeedback({ type: "success", text: `Deleted "${topic.title}".` });
      await loadDashboardData();
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Admin Overview</h2>
          <p className="text-muted mb-0">
            Create quiz topics, add questions, and track student performance.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary px-4"
          onClick={openCreateModal}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Create Topic
        </button>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`} role="alert">
          {feedback.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => setFeedback({ type: "", text: "" })}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="stat-icon bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-folder2-open"></i>
            </div>
            <div>
              <div className="stat-value">{stats.totalTopics}</div>
              <div className="stat-label">Topics</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="stat-icon bg-success bg-opacity-10 text-success">
              <i className="bi bi-patch-question"></i>
            </div>
            <div>
              <div className="stat-value">{stats.totalQuestions}</div>
              <div className="stat-label">Questions</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="stat-icon bg-info bg-opacity-10 text-info">
              <i className="bi bi-people"></i>
            </div>
            <div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Registered Users</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="stat-icon bg-warning bg-opacity-10 text-warning">
              <i className="bi bi-trophy"></i>
            </div>
            <div>
              <div className="stat-value">
                {stats.totalSubmissions > 0 ? `${stats.averagePercentage}%` : "—"}
              </div>
              <div className="stat-label">
                Avg Score ({stats.totalSubmissions} attempts)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Quiz Topics</h4>
        <span className="text-muted small">{topics.length} total</span>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border spinner-border-sm me-2"></div>
          Loading topics...
        </div>
      ) : topics.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center">
          <i className="bi bi-folder-plus fs-1 text-primary mb-2"></i>
          <h5>No topics created yet</h5>
          <p className="text-muted mb-3">
            Click &ldquo;Create Topic&rdquo; to build your first quiz.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {topics.map((topic) => (
            <div className="col-md-6 col-xl-4" key={topic.id}>
              <div className="topic-card p-4">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <h5 className="fw-bold mb-0">{topic.title}</h5>
                  <span className="topic-badge">
                    {topic.questionCount} {topic.questionCount === 1 ? "Q" : "Qs"}
                  </span>
                </div>

                <p className="text-muted small flex-grow-1 mb-3">
                  {topic.description}
                </p>

                {topic.createdAt && (
                  <div className="text-muted small mb-3">
                    <i className="bi bi-calendar3 me-1"></i>
                    Created {topic.createdAt}
                  </div>
                )}

                <div className="d-flex gap-2 mt-auto">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm flex-grow-1"
                    onClick={() => onManageQuestions(topic.id)}
                  >
                    <i className="bi bi-list-check me-1"></i>
                    Questions
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => openEditModal(topic)}
                    title="Edit topic"
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDeleteTopic(topic)}
                    title="Delete topic"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Topic Modal */}
      {isOpen && (
        <div className="modal-overlay">
          <form className="topic-modal" onSubmit={handleSaveTopic}>
            <div className="modal-header-custom">
              <h4>{editingTopic ? "Edit Topic" : "Create Topic"}</h4>
              <button
                type="button"
                className="close-button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="topic-title">
                Title
              </label>
              <input
                id="topic-title"
                type="text"
                className="form-control"
                placeholder="e.g. Java Basics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold" htmlFor="topic-desc">
                Description
              </label>
              <textarea
                id="topic-desc"
                className="form-control"
                rows={3}
                placeholder="Briefly describe what this quiz covers"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingTopic
                    ? "Save Changes"
                    : "Create Topic"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardComp;
