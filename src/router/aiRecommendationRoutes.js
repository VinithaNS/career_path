const express = require("express");
const router = express.Router();
const aiRecommendationController = require("../controller/aiRecommendationController");
const authMiddleware = require("../middleware/authMiddleware");

router.post(
  "/create",
  authMiddleware,
  aiRecommendationController.createRecommendation
);
router.get(
  "/student/:studentId/latest",
  authMiddleware,
  aiRecommendationController.getLatestByStudent
);
router.get(
  "/student/:studentId",
  authMiddleware,
  aiRecommendationController.getRecommendationsByStudent
);
router.get("/:id", authMiddleware, aiRecommendationController.getRecommendationById);

module.exports = router;
