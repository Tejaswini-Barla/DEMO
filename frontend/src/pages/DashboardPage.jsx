import { useEffect, useState } from "react";
import api from "../api/client";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then((response) => setData(response.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load dashboard"));
  }, []);

  if (error) {
    return <div className="alert error">{error}</div>;
  }

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <h1>Dashboard</h1>
          <p>Track projects, task status, and what is overdue.</p>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label="Projects" value={data?.summary.totalProjects ?? "--"} />
        <StatCard label="Tasks" value={data?.summary.totalTasks ?? "--"} />
        <StatCard label="Todo" value={data?.summary.todo ?? "--"} />
        <StatCard label="In Progress" value={data?.summary.inProgress ?? "--"} />
        <StatCard label="Done" value={data?.summary.done ?? "--"} />
        <StatCard label="Overdue" value={data?.summary.overdue ?? "--"} />
      </div>

      <section className="panel">
        <h2>Recent Tasks</h2>
        <div className="table">
          <div className="table-row table-head">
            <span>Title</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due Date</span>
          </div>
          {(data?.recentTasks || []).map((task) => (
            <div className="table-row" key={task.id}>
              <span>{task.title}</span>
              <span>{task.status}</span>
              <span>{task.priority}</span>
              <span>{task.dueDate || "-"}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
