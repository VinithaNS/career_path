const mongoose = require("mongoose");

const roadmapStepSchema = new mongoose.Schema({
  stepNumber: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  topics: [{ type: String }],
  tools: [{ type: String }],
  practicePlatforms: [{ type: String }],
  miniProject: { type: String },
  estimatedDuration: { type: String }
});

const careerRoadmapSchema = new mongoose.Schema(
  {
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: "Career" },
    title: { type: String, required: true },
    slug: { type: String },
    description: { type: String },
    duration: { type: String, default: "12-18 Months" },
    steps: [roadmapStepSchema],
    requiredSkills: [{ type: String }],
    recommendedCourses: [{ type: String }],
    recommendedCertifications: [{ type: String }],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CareerRoadmap", careerRoadmapSchema);
