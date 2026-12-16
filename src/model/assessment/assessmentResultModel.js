const mongoose = require("mongoose");

const assessmentResultSchema = new mongoose.Schema(
  {
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentAttempt",
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment" },
    totalQuestions: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    wrongAnswers: { type: Number, default: 0 },
    skippedQuestions: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    passingScore: { type: Number, default: 40 },
    passed: { type: Boolean, default: true },
    resultStatus: {
      type: String,
      enum: ["Passed", "Needs Improvement"],
      default: "Passed"
    },
    recommendedStream: {
      type: String,
      default: ""
    },
    streamScores: {
      science: { type: Number, default: 0 },
      commerce: { type: Number, default: 0 },
      arts: { type: Number, default: 0 },
      diploma: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

assessmentResultSchema.index({ studentId: 1, createdAt: -1 });
assessmentResultSchema.index({ attemptId: 1 });

module.exports = mongoose.model("AssessmentResult", assessmentResultSchema);
