const sequelize = require("../config/db");
const User = require("./User");
const Project = require("./Project");
const Task = require("./Task");
const ProjectMember = require("./ProjectMember");

User.hasMany(Project, {
  foreignKey: "createdByUserId",
  as: "createdProjects"
});

Project.belongsTo(User, {
  foreignKey: "createdByUserId",
  as: "creator"
});

Project.belongsToMany(User, {
  through: ProjectMember,
  foreignKey: "projectId",
  otherKey: "userId",
  as: "members"
});

User.belongsToMany(Project, {
  through: ProjectMember,
  foreignKey: "userId",
  otherKey: "projectId",
  as: "projects"
});

Project.hasMany(Task, {
  foreignKey: "projectId",
  as: "tasks"
});

Task.belongsTo(Project, {
  foreignKey: "projectId",
  as: "project"
});

User.hasMany(Task, {
  foreignKey: "assignedToUserId",
  as: "assignedTasks"
});

Task.belongsTo(User, {
  foreignKey: "assignedToUserId",
  as: "assignedTo"
});

User.hasMany(Task, {
  foreignKey: "createdByUserId",
  as: "createdTasks"
});

Task.belongsTo(User, {
  foreignKey: "createdByUserId",
  as: "creator"
});

async function initDb() {
  const syncEnabled = String(process.env.DB_SYNC || "true").toLowerCase() === "true";
  await sequelize.authenticate();
  if (syncEnabled) {
    await sequelize.sync();
  }
}

module.exports = {
  sequelize,
  initDb,
  User,
  Project,
  Task,
  ProjectMember
};
