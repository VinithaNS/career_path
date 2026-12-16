const mongoose = require("mongoose");

const eleventhGroupSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    groupName: { type: String, required: true },
    groupCode: { type: String, required: true, unique: true },
    description: { type: String },
    subjects: [{ type: String }],
    eligibility: { type: String },
    careerOptions: [{ type: String }],
    courseOptions: [{ type: String }],
    imageUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

eleventhGroupSchema.index({ isActive: 1, displayOrder: 1 });
eleventhGroupSchema.index({ categoryId: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model("EleventhGroup", eleventhGroupSchema);
