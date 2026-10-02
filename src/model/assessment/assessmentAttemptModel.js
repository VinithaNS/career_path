const mongoose = require("mongoose");

const assessmentAttemptSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "AssessmentQuestion"
        },
        selectedAnswer: { type: String }
      }
    ],
    isCompleted: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AssessmentAttempt", assessmentAttemptSchema);
