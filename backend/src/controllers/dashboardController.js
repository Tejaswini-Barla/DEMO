const { Op } = require("sequelize");
const { Project, Task, ProjectMember } = require("../models");

async function dashboard(req, res) {
  let projectFilter = {};
  let taskFilter = {};

  if (req.user.role !== "Admin") {
    const memberships = await ProjectMember.findAll({
      where: { userId: req.user.id },
      attributes: ["projectId"]
    });
    const projectIds = memberships.map((m) => m.projectId);
    const safeIds = projectIds.length ? projectIds : [0];
    projectFilter = { id: { [Op.in]: safeIds } };
    taskFilter = {
      [Op.or]: [
        { assignedToUserId: req.user.id },
        { projectId: { [Op.in]: safeIds } }
      ]
    };
  }

  const [totalProjects, tasks, recentTasks] = await Promise.all([
    Project.count({ where: projectFilter }),
    Task.findAll({ where: taskFilter }),
    Task.findAll({
      where: taskFilter,
      order: [["createdAt", "DESC"]],
      limit: 5
    })
  ]);

  const summary = {
    totalProjects,
    totalTasks: tasks.length,
    todo: tasks.filter((task) => task.status === "Todo").length,
    inProgress: tasks.filter((task) => task.status === "InProgress").length,
    done: tasks.filter((task) => task.status === "Done").length,
    overdue: tasks.filter((task) => {
      if (!task.dueDate) return false;
      return task.status !== "Done" && new Date(task.dueDate) < new Date();
    }).length
  };

  res.json({
    summary,
    recentTasks
  });
}

module.exports = { dashboard };
