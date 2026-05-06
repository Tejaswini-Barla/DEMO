const { User } = require("../models");

async function listUsers(req, res) {
  const where = {};

  if (req.query.role) {
    where.role = req.query.role;
  }

  const users = await User.findAll({
    where,
    attributes: ["id", "name", "email", "role"],
    order: [["name", "ASC"]]
  });

  res.json({ users });
}

module.exports = { listUsers };
