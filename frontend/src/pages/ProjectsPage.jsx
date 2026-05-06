import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  name: "",
  description: "",
  deadline: "",
  memberIds: []
};

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadProjects = async () => {
    const { data } = await api.get("/projects");
    setProjects(data.projects);
  };

  const loadUsers = async () => {
    const { data } = await api.get("/users");
    setUsers(data.users);
  };

  useEffect(() => {
    loadProjects().catch((err) => setError(err.response?.data?.message || "Failed to load projects"));
    if (user?.role === "Admin") {
      loadUsers().catch((err) => setError(err.response?.data?.message || "Failed to load users"));
    }
  }, [user?.role]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/projects", {
        name: form.name,
        description: form.description,
        deadline: form.deadline || null,
        memberIds: form.memberIds
      });
      setForm(emptyForm);
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Project creation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <h1>Projects</h1>
          <p>Manage project teams, assignments, and progress.</p>
        </div>
      </section>

      {user?.role === "Admin" && (
        <section className="panel">
          <h2>Create Project</h2>
          {error && <div className="alert error">{error}</div>}
          <form className="grid-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label>
              Deadline
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </label>
            <label className="full-span">
              Description
              <textarea
                rows="4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>
            <label className="full-span">
              Select team members to work on this project
              {users.length === 0 && (
                <p className="helper-text">
                  No additional users found yet. Ask teammates to sign up, then refresh this page.
                </p>
              )}
              <div className="picker-grid">
                {users.filter((candidate) => candidate.id !== user?.id).map((candidate) => {
                  const checked = form.memberIds.includes(candidate.id);
                  return (
                    <label key={candidate.id} className="picker-card">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setForm((current) => ({
                            ...current,
                            memberIds: e.target.checked
                              ? [...current.memberIds, candidate.id]
                              : current.memberIds.filter((id) => id !== candidate.id)
                          }));
                        }}
                      />
                      <span>
                        <strong>{candidate.name}</strong>
                        <small>{candidate.email}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
            </label>
            <button className="button" disabled={loading}>
              {loading ? "Creating..." : "Create Project"}
            </button>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>All Accessible Projects</h2>
        <div className="project-grid">
          {projects.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="project-card">
              <h3>{project.name}</h3>
              <p>{project.description || "No description"}</p>
              <div className="project-meta">
                <span>Members: {project.members?.length || 0}</span>
                <span>Tasks: {project.tasks?.length || 0}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
