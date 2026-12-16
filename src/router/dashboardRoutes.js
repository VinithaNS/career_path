const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { roleMiddleware } = require("../middleware/roleMiddleware");
const {
  getAdminDashboard,
  getStudentDashboard,
  getParentDashboard,
  getTeacherDashboard,
  getCounselorDashboard,
  createDashboardTask,
  toggleDashboardTask,
  createCounselingSession
} = require("../controller/dashboardController");

router.get(
  "/admin",
  authMiddleware,
  roleMiddleware("admin"),
  getAdminDashboard
);
router.get(
  "/student",
  authMiddleware,
  roleMiddleware("student"),
  getStudentDashboard
);
router.get(
  "/parent",
  authMiddleware,
  roleMiddleware("parent"),
  getParentDashboard
);
router.get(
  "/teacher",
  authMiddleware,
  roleMiddleware("teacher"),
  getTeacherDashboard
);
router.get(
  "/counselor",
  authMiddleware,
  roleMiddleware("counselor"),
  getCounselorDashboard
);

router.post("/tasks", authMiddleware, createDashboardTask);
router.patch("/tasks/:id/toggle", authMiddleware, toggleDashboardTask);
router.post(
  "/sessions",
  authMiddleware,
  roleMiddleware("counselor", "admin"),
  createCounselingSession
);

module.exports = router;
