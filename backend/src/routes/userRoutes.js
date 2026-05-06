const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const { listUsers } = require("../controllers/userController");

const router = express.Router();

router.use(requireAuth);
router.use(requireRole("Admin"));

router.get("/", listUsers);

module.exports = router;
