import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [memberInput, setMemberInput] = useState("");
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "Medium",
    assignedToUserId: ""
  });

  const loadProject = async () => {
    const { data } = await api.get(`/projects/${id}`);
    setProject(data.project);
    setMembers(data.project.members || []);
  };

  useEffect(() => {
    loadProject().catch((err) => setError(err.response?.data?.message || "Failed to load project"));
  }, [id]);

  const addMember = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post(`/projects/${id}/members`, { emails: [memberInput] });
      setMemberInput("");
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const createTask = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/tasks", {
        projectId: Number(id),
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate || null,
        priority: taskForm.priority,
        assignedToUserId: taskForm.assignedToUserId ? Number(taskForm.assignedToUserId) : null
      });
      setTaskForm({
        title: "",
        description: "",
        dueDate: "",
        priority: "Medium",
        assignedToUserId: ""
      });
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    }
  };

  const removeMember = async (memberId) => {
    setError("");
    try {
      await api.delete(`/projects/${id}/members/${memberId}`);
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member");
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    setError("");
    try {
      await api.put(`/tasks/${taskId}`, { status });
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  if (error) {
    return <div className="alert error">{error}</div>;
  }

  if (!project) {
    return <div className="page-center">Loading project...</div>;
  }

  const canManage = user?.role === "Admin" || project.createdByUserId === user?.id;
  const canCreateTask = canManage || members.some((member) => member.id === user?.id);

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <h1>{project.name}</h1>
          <p>{project.description || "No description"}</p>
        </div>
        <div className="project-meta">
          <span>Deadline: {project.deadline || "-"}</span>
          <span>Creator: {project.creator?.name}</span>
        </div>
      </section>

      <section className="panel">
        <h2>Team</h2>
        <div className="chips">
          {members.map((member) => (
            <span className="chip" key={member.id}>
              {member.name} ({member.role})
            </span>
          ))}
        </div>
        {canManage && members.length > 0 && (
          <div className="chips" style={{ marginTop: "0.75rem" }}>
            {members
              .filter((member) => member.id !== project.createdByUserId)
              .map((member) => (
                <button
                  type="button"
                  key={member.id}
                  className="chip chip-button"
                  onClick={() => removeMember(member.id)}
                >
                  Remove {member.name}
                </button>
              ))}
          </div>
        )}
        {canManage && (
          <form className="inline-form" onSubmit={addMember}>
            <input
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              placeholder="Add member by email"
              type="email"
              required
            />
            <button className="button">Add Member</button>
          </form>
        )}
      </section>

      {canCreateTask && (
        <section className="panel">
          <h2>Create Task</h2>
          <p className="helper-text">
            Members in this project can create tasks here. Admins and project owners can also manage members.
          </p>
          <form className="grid-form" onSubmit={createTask}>
            <label>
              Title
              <input
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                required
              />
            </label>
            <label>
              Priority
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>
            <label>
              Due Date
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
            </label>
            <label className="full-span">
              Description
              <textarea
                rows="3"
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              />
            </label>
            <label className="full-span">
              Assign To Team Member
              <select
                value={taskForm.assignedToUserId}
                onChange={(e) => setTaskForm({ ...taskForm, assignedToUserId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </label>
            <button className="button">Create Task</button>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>Tasks</h2>
        <div className="task-list">
          {project.tasks?.map((task) => (
            <article className="task-card" key={task.id}>
              <div className="task-topline">
                <h3>{task.title}</h3>
                <span className={`status status-${task.status}`}>{task.status}</span>
              </div>
              <p>{task.description || "No description"}</p>
              <div className="project-meta">
                <span>Priority: {task.priority}</span>
                <span>Due: {task.dueDate || "-"}</span>
                <span>Assignee: {task.assignedTo?.name || "Unassigned"}</span>
              </div>
              <div className="task-actions">
                {(canManage || task.assignedTo?.id === user?.id) && (
                  <>
                    <button type="button" className="button button-secondary" onClick={() => updateTaskStatus(task.id, "Todo")}>
                      Todo
                    </button>
                    <button type="button" className="button button-secondary" onClick={() => updateTaskStatus(task.id, "InProgress")}>
                      In Progress
                    </button>
                    <button type="button" className="button button-secondary" onClick={() => updateTaskStatus(task.id, "Done")}>
                      Done
                    </button>
                  </>
                )}
                {canManage && (
                  <button type="button" className="button button-danger" onClick={() => deleteTask(task.id)}>
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
