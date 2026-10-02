const express = require("express");
const router = express.Router();
const assessmentResultController = require("../controller/assessmentResultController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, assessmentResultController.createResult);
router.get(
  "/student/:studentId/latest",
  authMiddleware,
  assessmentResultController.getLatestResultByStudent
);
router.get(
  "/student/:studentId",
  authMiddleware,
  assessmentResultController.getResultsByStudent
);
router.get(
  "/assessment/:assessmentId",
  authMiddleware,
  assessmentResultController.getResultByAssessmentId
);
router.get("/:id", assessmentResultController.getResultById);

module.exports = router;
