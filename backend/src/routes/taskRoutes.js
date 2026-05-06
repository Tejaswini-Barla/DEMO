const express = require("express");
const { body } = require("express-validator");
const { createTask, deleteTask, listTasks, updateTask } = require("../controllers/taskController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", listTasks);
router.post(
  "/",
  [
    body("projectId").isInt({ min: 1 }).withMessage("Project is required"),
    body("title").trim().isLength({ min: 2 }).withMessage("Task title is required")
  ],
  createTask
);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
