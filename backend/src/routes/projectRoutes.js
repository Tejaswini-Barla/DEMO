const express = require("express");
const { body } = require("express-validator");
const {
  addMembers,
  createProject,
  getProject,
  listProjects,
  removeMember,
  updateProject
} = require("../controllers/projectController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", listProjects);
router.post(
  "/",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Project name is required")
  ],
  createProject
);
router.get("/:id", getProject);
router.put("/:id", updateProject);
router.post("/:id/members", addMembers);
router.delete("/:id/members/:userId", removeMember);

module.exports = router;
