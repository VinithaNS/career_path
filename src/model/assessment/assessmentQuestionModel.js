const mongoose = require("mongoose");

const assessmentQuestionSchema = new mongoose.Schema(
  {
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentCategory"
    },
    questionText: { type: String, required: true },
    questionType: { type: String, default: "MCQ" },
    streamTag: {
      type: String,
      enum: ["science", "commerce", "arts", "diploma", "general"],
      default: "general"
    },
    options: [
      {
        optionText: { type: String, required: true },
        optionValue: { type: String, required: true },
        streamTag: {
          type: String,
          enum: ["science", "commerce", "arts", "diploma", "general"],
          default: "general"
        }
      }
    ],
    correctAnswer: { type: String, required: true },
    explanation: { type: String },
    marks: { type: Number, default: 1 },
    difficulty: { type: String, default: "Medium" },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

assessmentQuestionSchema.index({ assessment: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model("AssessmentQuestion", assessmentQuestionSchema);
