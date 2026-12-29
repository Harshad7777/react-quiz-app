import { useState } from "react";

import Navbar from "../Components/Navbar";
import AdminDashboardComp from "../Components/AdminDashboardComp";
import AdminQuestions from "../Components/AdminQuestions";
import AdminSubmissions from "../Components/AdminSubmissions";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("Topics");
  const [selectedTopicId, setSelectedTopicId] = useState("");

  function handleManageQuestions(topicId) {
    setSelectedTopicId(String(topicId));
    setActiveTab("Questions");
  }

  return (
    <div>
      <Navbar />

      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="sidebar-heading">Admin Panel</div>

          <button
            type="button"
            className={`sidebar-btn ${activeTab === "Topics" ? "active" : ""}`}
            onClick={() => setActiveTab("Topics")}
          >
            <i className="bi bi-folder2-open"></i>
            Topics &amp; Overview
          </button>

          <button
            type="button"
            className={`sidebar-btn ${activeTab === "Questions" ? "active" : ""}`}
            onClick={() => setActiveTab("Questions")}
          >
            <i className="bi bi-patch-question"></i>
            Questions
          </button>

          <button
            type="button"
            className={`sidebar-btn ${activeTab === "Submissions" ? "active" : ""}`}
            onClick={() => setActiveTab("Submissions")}
          >
            <i className="bi bi-bar-chart-line"></i>
            Submissions
          </button>
        </aside>

        <main className="dashboard-content">
          {activeTab === "Topics" && (
            <AdminDashboardComp onManageQuestions={handleManageQuestions} />
          )}

          {activeTab === "Questions" && (
            <AdminQuestions
              initialTopicId={selectedTopicId}
              onTopicChange={setSelectedTopicId}
            />
          )}

          {activeTab === "Submissions" && <AdminSubmissions />}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
