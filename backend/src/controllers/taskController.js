const { validationResult } = require("express-validator");
const { Task, Project, ProjectMember, User } = require("../models");

function validate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return true;
  }
  return false;
}

async function hasProjectAccess(projectId, user) {
  if (user.role === "Admin") return true;
  const project = await Project.findByPk(projectId);
  if (!project) return false;
  if (project.createdByUserId === user.id) return true;
  const member = await ProjectMember.findOne({ where: { projectId, userId: user.id } });
  return !!member;
}

async function createTask(req, res) {
  if (validate(req, res)) return;
  const project = await Project.findByPk(req.body.projectId);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (req.user.role !== "Admin" && project.createdByUserId !== req.user.id) {
    const member = await ProjectMember.findOne({
      where: { projectId: project.id, userId: req.user.id }
    });
    if (!member) {
      return res.status(403).json({ message: "Forbidden" });
    }
  }

  const { title, description, status, priority, dueDate, assignedToUserId } = req.body;

  if (assignedToUserId) {
    const member = await ProjectMember.findOne({
      where: { projectId: project.id, userId: assignedToUserId }
    });
    if (!member && assignedToUserId !== req.user.id) {
      return res.status(400).json({ message: "Assignee must be a project member" });
    }
  }

  const task = await Task.create({
    title,
    description,
    status: status || "Todo",
    priority: priority || "Medium",
    dueDate: dueDate || null,
    projectId: project.id,
    assignedToUserId: assignedToUserId || null,
    createdByUserId: req.user.id
  });

  res.status(201).json({ task });
}

async function listTasks(req, res) {
  const where = {};
  if (req.query.projectId) {
    where.projectId = req.query.projectId;
  }
  if (req.user.role !== "Admin" && !req.query.projectId) {
    where.assignedToUserId = req.user.id;
  }

  const tasks = await Task.findAll({
    where,
    include: [
      { model: Project, as: "project", attributes: ["id", "name", "deadline"] },
      { model: User, as: "assignedTo", attributes: ["id", "name", "email", "role"] }
    ],
    order: [["createdAt", "DESC"]]
  });

  if (req.query.projectId && req.user.role !== "Admin") {
    const allowed = await hasProjectAccess(req.query.projectId, req.user);
    if (!allowed) {
      return res.status(403).json({ message: "Forbidden" });
    }
  }

  res.json({ tasks });
}

async function updateTask(req, res) {
  if (validate(req, res)) return;

  const task = await Task.findByPk(req.params.id, {
    include: [{ model: Project, as: "project" }]
  });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const isProjectAdmin = req.user.role === "Admin" || task.project.createdByUserId === req.user.id;
  const isAssignee = task.assignedToUserId === req.user.id;

  if (!isProjectAdmin && !isAssignee) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { title, description, status, priority, dueDate, assignedToUserId } = req.body;
  if (assignedToUserId !== undefined && assignedToUserId !== null) {
    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: assignedToUserId }
    });
    if (!member && assignedToUserId !== req.user.id) {
      return res.status(400).json({ message: "Assignee must be a project member" });
    }
  }

  if (!isProjectAdmin && isAssignee) {
    await task.update({
      status: status ?? task.status
    });
  } else {
    await task.update({
      title: title ?? task.title,
      description: description ?? task.description,
      status: status ?? task.status,
      priority: priority ?? task.priority,
      dueDate: dueDate === undefined ? task.dueDate : dueDate || null,
      assignedToUserId: assignedToUserId === undefined ? task.assignedToUserId : assignedToUserId
    });
  }

  res.json({ task });
}

async function deleteTask(req, res) {
  const task = await Task.findByPk(req.params.id, {
    include: [{ model: Project, as: "project" }]
  });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const canDelete = req.user.role === "Admin" || task.project.createdByUserId === req.user.id;
  if (!canDelete) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await task.destroy();
  res.json({ message: "Task deleted" });
}

module.exports = {
  createTask,
  listTasks,
  updateTask,
  deleteTask
};
