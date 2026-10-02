const express = require("express");
const router = express.Router();
const assessmentAttemptController = require("../controller/assessmentAttemptController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/start", authMiddleware, assessmentAttemptController.startAttempt);
router.post(
  "/answer/:attemptId",
  authMiddleware,
  assessmentAttemptController.submitAnswer
);
router.post(
  "/complete/:attemptId",
  authMiddleware,
  assessmentAttemptController.completeAttempt
);
router.get(
  "/student/:studentId",
  authMiddleware,
  assessmentAttemptController.getAttemptsByStudent
);
router.get(
  "/assessment/:assessmentId",
  authMiddleware,
  assessmentAttemptController.getAttemptByAssessment
);
router.get(
  "/:attemptId",
  authMiddleware,
  assessmentAttemptController.getAttemptById
);

module.exports = router;
