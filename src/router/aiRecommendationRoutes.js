const express = require("express");
const router = express.Router();
const aiRecommendationController = require("../controller/aiRecommendationController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", aiRecommendationController.createRecommendation);
router.get(
  "/student/:studentId/latest",
  authMiddleware,
  aiRecommendationController.getLatestByStudent
);
router.get("/:id", aiRecommendationController.getRecommendationById);

module.exports = router;
