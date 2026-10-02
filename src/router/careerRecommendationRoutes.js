const express = require("express");
const {
  getRecommendationsAfterAssessment,
  createRecommendation,
  getAllRecommendations,
  getRecommendationById,
  updateRecommendation,
  deleteRecommendation
} = require("../controller/careerRecommendationController.js");

// Direct CommonJS imports to prevent TypeError issues
const authMiddleware = require("../middleware/authMiddleware.js");
const { roleMiddleware } = require("../middleware/roleMiddleware.js");

const router = express.Router();

// Dynamic Assessment Flow: Get recommendations by Assessment Attempt ID
router.get(
  "/assessment/:attemptId",
  authMiddleware,
  getRecommendationsAfterAssessment
);

// Standard CRUD Operations
router.get("/all", authMiddleware, getAllRecommendations);
router.get("/:id", authMiddleware, getRecommendationById);

router.post(
  "/create",
  authMiddleware,
  roleMiddleware("admin"),
  createRecommendation
);
router.put(
  "/update/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateRecommendation
);
router.delete(
  "/delete/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteRecommendation
);

module.exports = router;
