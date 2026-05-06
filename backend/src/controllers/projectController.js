const { validationResult } = require("express-validator");
const { Project, ProjectMember, User, Task } = require("../models");

function sendValidationError(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return true;
  }
  return false;
}

async function canAccessProject(projectId, user) {
  if (user.role === "Admin") return true;
  const project = await Project.findByPk(projectId, {
    include: [{ model: User, as: "members", where: { id: user.id }, required: false }]
  });
  if (!project) return false;
  return project.createdByUserId === user.id || project.members.length > 0;
}

async function createProject(req, res) {
  if (sendValidationError(req, res)) return;
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Only Admins can create projects" });
  }

  const { name, description, deadline, memberIds = [], memberEmails = [] } = req.body;
  const project = await Project.create({
    name,
    description,
    deadline: deadline || null,
    createdByUserId: req.user.id
  });

  const usersByEmail = memberEmails.length
    ? await User.findAll({ where: { email: memberEmails } })
    : [];
  const uniqueMemberIds = [
    req.user.id,
    ...memberIds.map((id) => Number(id)),
    ...usersByEmail.map((user) => user.id)
  ].filter(Boolean);
  await ProjectMember.bulkCreate(
    uniqueMemberIds.map((userId) => ({ projectId: project.id, userId })),
    { ignoreDuplicates: true }
  );

  res.status(201).json(project);
}

async function listProjects(req, res) {
  if (req.user.role === "Admin") {
    const projects = await Project.findAll({
      include: [
        { model: User, as: "creator", attributes: ["id", "name", "email", "role"] },
        { model: User, as: "members", attributes: ["id", "name", "email", "role"] },
        { model: Task, as: "tasks", attributes: ["id", "status", "dueDate"] }
      ],
      order: [["createdAt", "DESC"]]
    });

    return res.json({ projects });
  }

  const [createdProjects, memberProjects] = await Promise.all([
    Project.findAll({
      where: { createdByUserId: req.user.id },
      include: [
        { model: User, as: "creator", attributes: ["id", "name", "email", "role"] },
        { model: User, as: "members", attributes: ["id", "name", "email", "role"] },
        { model: Task, as: "tasks", attributes: ["id", "status", "dueDate"] }
      ],
      order: [["createdAt", "DESC"]]
    }),
    Project.findAll({
      include: [
        {
          model: User,
          as: "members",
          attributes: ["id", "name", "email", "role"],
          where: { id: req.user.id },
          required: true
        },
        { model: User, as: "creator", attributes: ["id", "name", "email", "role"] },
        { model: Task, as: "tasks", attributes: ["id", "status", "dueDate"] }
      ],
      order: [["createdAt", "DESC"]]
    })
  ]);

  const projectMap = new Map();
  [...createdProjects, ...memberProjects].forEach((project) => {
    projectMap.set(project.id, project);
  });

  res.json({ projects: Array.from(projectMap.values()) });
}

async function getProject(req, res) {
  const project = await Project.findByPk(req.params.id, {
    include: [
      { model: User, as: "creator", attributes: ["id", "name", "email", "role"] },
      { model: User, as: "members", attributes: ["id", "name", "email", "role"] },
      {
        model: Task,
        as: "tasks",
        include: [{ model: User, as: "assignedTo", attributes: ["id", "name", "email", "role"] }],
        order: [["createdAt", "DESC"]]
      }
    ]
  });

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

  res.json({ project });
}

async function updateProject(req, res) {
  if (sendValidationError(req, res)) return;
  const project = await Project.findByPk(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (req.user.role !== "Admin" && project.createdByUserId !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { name, description, deadline } = req.body;
  await project.update({
    name: name ?? project.name,
    description: description ?? project.description,
    deadline: deadline === undefined ? project.deadline : deadline || null
  });

  res.json({ project });
}

async function addMembers(req, res) {
  const project = await Project.findByPk(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (req.user.role !== "Admin" && project.createdByUserId !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { memberIds = [], emails = [] } = req.body;
  const usersByEmail = emails.length
    ? await User.findAll({ where: { email: emails } })
    : [];
  const allIds = [
    ...memberIds.map((id) => Number(id)),
    ...usersByEmail.map((user) => user.id)
  ].filter(Boolean);

  await ProjectMember.bulkCreate(
    allIds.map((userId) => ({ projectId: project.id, userId })),
    { ignoreDuplicates: true }
  );

  const members = await User.findAll({
    where: { id: allIds },
    attributes: ["id", "name", "email", "role"]
  });

  res.json({ members });
}

async function removeMember(req, res) {
  const project = await Project.findByPk(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (req.user.role !== "Admin" && project.createdByUserId !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await ProjectMember.destroy({
    where: {
      projectId: project.id,
      userId: req.params.userId
    }
  });

  res.json({ message: "Member removed" });
}

module.exports = {
  createProject,
  listProjects,
  getProject,
  updateProject,
  addMembers,
  removeMember
};
