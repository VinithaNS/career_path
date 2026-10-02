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
    options: [
      {
        optionText: { type: String, required: true },
        optionValue: { type: String, required: true }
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

module.exports = mongoose.model("AssessmentQuestion", assessmentQuestionSchema);
