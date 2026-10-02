const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentCategory"
    },
    instructions: { type: String },
    duration: { type: Number, required: true },
    totalQuestions: { type: Number, default: 0 },
    passingScore: { type: Number, default: 40 },
    difficulty: { type: String, default: "Medium" },
    isActive: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 1 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
