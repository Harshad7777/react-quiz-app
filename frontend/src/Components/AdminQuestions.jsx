import { useEffect, useState } from "react";
import { apiRequest } from "../api";

const EMPTY_FORM = {
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
};

function AdminQuestions({ initialTopicId, onTopicChange }) {
  const [topics, setTopics] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(initialTopicId || "");
  const [questions, setQuestions] = useState([]);

  const [loadingTopics, setLoadingTopics] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadTopics() {
      setLoadingTopics(true);
      try {
        const data = await apiRequest("/topics/all");
        setTopics(data);
        if (!selectedTopicId && data.length > 0) {
          const firstId = String(data[0].id);
          setSelectedTopicId(firstId);
          onTopicChange?.(firstId);
        }
      } catch (err) {
        setFeedback({ type: "danger", text: err.message });
      } finally {
        setLoadingTopics(false);
      }
    }
    loadTopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadQuestions(topicId) {
    if (!topicId) {
      setQuestions([]);
      return;
    }
    setLoadingQuestions(true);
    try {
      const data = await apiRequest(`/api/questions/topic/${topicId}`);
      setQuestions(data);
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    } finally {
      setLoadingQuestions(false);
    }
  }

  useEffect(() => {
    if (!selectedTopicId) {
      return;
    }
    let ignore = false;
    async function fetchQuestions() {
      setLoadingQuestions(true);
      try {
        const data = await apiRequest(`/api/questions/topic/${selectedTopicId}`);
        if (!ignore) {
          setQuestions(data);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({ type: "danger", text: err.message });
        }
      } finally {
        if (!ignore) {
          setLoadingQuestions(false);
        }
      }
    }
    fetchQuestions();
    return () => {
      ignore = true;
    };
  }, [selectedTopicId]);

  function handleSelectTopic(e) {
    const id = e.target.value;
    setSelectedTopicId(id);
    onTopicChange?.(id);
    setFeedback({ type: "", text: "" });
  }

  function openAddModal() {
    setEditingQuestion(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  }

  function openEditModal(q) {
    setEditingQuestion(q);
    setForm({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctOption: q.correctOption,
    });
    setIsModalOpen(true);
  }

  async function handleSaveQuestion(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });

    const payload = {
      topicId: Number(selectedTopicId),
      questionText: form.questionText.trim(),
      optionA: form.optionA.trim(),
      optionB: form.optionB.trim(),
      optionC: form.optionC.trim(),
      optionD: form.optionD.trim(),
      correctOption: form.correctOption,
    };

    try {
      if (editingQuestion) {
        await apiRequest(`/api/questions/update/${editingQuestion.id}`, {
          method: "PUT",
          body: payload,
        });
        setFeedback({ type: "success", text: "Question updated successfully." });
      } else {
        await apiRequest("/api/questions/add", {
          method: "POST",
          body: payload,
        });
        setFeedback({ type: "success", text: "Question added successfully." });
      }
      setIsModalOpen(false);
      await loadQuestions(selectedTopicId);
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(q) {
    if (!window.confirm("Delete this question?")) return;
    try {
      await apiRequest(`/api/questions/delete/${q.id}`, { method: "DELETE" });
      setFeedback({ type: "success", text: "Question deleted." });
      await loadQuestions(selectedTopicId);
    } catch (err) {
      setFeedback({ type: "danger", text: err.message });
    }
  }

  const selectedTopic = topics.find((t) => String(t.id) === String(selectedTopicId));

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Manage Questions</h2>
          <p className="text-muted mb-0">
            Select a topic to add, edit, or remove multiple-choice questions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary px-4"
          disabled={!selectedTopicId}
          onClick={openAddModal}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Add Question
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

      <div className="card border-0 shadow-sm p-3 mb-4">
        <div className="row align-items-center g-2">
          <div className="col-auto">
            <label htmlFor="topic-select" className="fw-semibold mb-0">
              Topic:
            </label>
          </div>
          <div className="col-md-5 col-lg-4">
            <select
              id="topic-select"
              className="form-select"
              value={selectedTopicId}
              onChange={handleSelectTopic}
              disabled={loadingTopics || topics.length === 0}
            >
              {topics.length === 0 ? (
                <option value="">No topics available</option>
              ) : (
                topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title}
                  </option>
                ))
              )}
            </select>
          </div>
          {selectedTopic && (
            <div className="col-md text-muted small">
              Showing {questions.length}{" "}
              {questions.length === 1 ? "question" : "questions"} for{" "}
              <strong>{selectedTopic.title}</strong>
            </div>
          )}
        </div>
      </div>

      {loadingQuestions ? (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border spinner-border-sm me-2"></div>
          Loading questions...
        </div>
      ) : !selectedTopicId ? (
        <div className="alert alert-info">
          Create a topic first from the Topics tab, then add questions here.
        </div>
      ) : questions.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center">
          <i className="bi bi-patch-question fs-1 text-primary mb-2"></i>
          <h5>No questions yet</h5>
          <p className="text-muted mb-3">
            Add at least one question so students can start this quiz.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {questions.map((q, index) => (
            <div className="card border-0 shadow-sm p-4" key={q.id}>
              <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                <h6 className="fw-bold mb-0">
                  <span className="badge bg-primary me-2">Q{index + 1}</span>
                  {q.questionText}
                </h6>
                <div className="d-flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => openEditModal(q)}
                    title="Edit question"
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(q)}
                    title="Delete question"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>

              <div className="row g-2">
                {["A", "B", "C", "D"].map((key) => {
                  const text = q[`option${key}`];
                  const isCorrect = q.correctOption === key;
                  return (
                    <div className="col-md-6" key={key}>
                      <div
                        className={`review-option d-flex align-items-center justify-content-between ${
                          isCorrect ? "is-correct" : "bg-light"
                        }`}
                      >
                        <span>
                          <strong>{key}.</strong> {text}
                        </span>
                        {isCorrect && (
                          <span className="badge bg-success ms-2">Correct</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <form className="topic-modal modal-lg" onSubmit={handleSaveQuestion}>
            <div className="modal-header-custom">
              <h4>{editingQuestion ? "Edit Question" : "Add Question"}</h4>
              <button
                type="button"
                className="close-button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="q-text">
                Question Text
              </label>
              <textarea
                id="q-text"
                className="form-control"
                rows={2}
                placeholder="Type the question here..."
                value={form.questionText}
                onChange={(e) => setForm({ ...form, questionText: e.target.value })}
                required
              />
            </div>

            <div className="row g-3 mb-3">
              {["A", "B", "C", "D"].map((key) => (
                <div className="col-md-6" key={key}>
                  <label className="form-label fw-semibold" htmlFor={`opt-${key}`}>
                    Option {key}
                  </label>
                  <input
                    id={`opt-${key}`}
                    type="text"
                    className="form-control"
                    placeholder={`Enter option ${key}`}
                    value={form[`option${key}`]}
                    onChange={(e) =>
                      setForm({ ...form, [`option${key}`]: e.target.value })
                    }
                    required
                  />
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold" htmlFor="correct-opt">
                Correct Answer
              </label>
              <select
                id="correct-opt"
                className="form-select"
                value={form.correctOption}
                onChange={(e) => setForm({ ...form, correctOption: e.target.value })}
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingQuestion
                    ? "Save Changes"
                    : "Add Question"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminQuestions;
