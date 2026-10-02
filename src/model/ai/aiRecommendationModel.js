const mongoose = require("mongoose");

const aiRecommendationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    assessmentResultId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentResult"
    },
    careerRecommendations: [
      {
        career: { type: mongoose.Schema.Types.ObjectId, ref: "Career" },
        matchPercentage: { type: Number },
        reason: { type: String },
        strengths: [{ type: String }],
        skillsToDevelop: [{ type: String }]
      }
    ],
    overallRecommendation: { type: String },
    studentStrengths: [{ type: String }],
    recommendedSkills: [{ type: String }],
    suggestedLearningPath: [{ type: String }],
    aiGenerated: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AIRecommendation", aiRecommendationSchema);
