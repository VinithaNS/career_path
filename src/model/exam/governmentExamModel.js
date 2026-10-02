const mongoose = require("mongoose");

const governmentExamSchema = new mongoose.Schema(
  {
    examName: { type: String, required: true },
    examCode: { type: String, required: true, unique: true },
    conductingAuthority: { type: String },
    examType: { type: String },
    description: { type: String },
    eligibility: { type: String },
    qualification: { type: String },
    ageLimit: { type: String },
    applicationMode: { type: String },
    examMode: { type: String },
    officialWebsite: { type: String },
    applicationFee: { type: String },
    examFrequency: { type: String },
    relatedCareers: [{ type: String }],
    relatedSkills: [{ type: String }],
    imageUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("GovernmentExam", governmentExamSchema);
