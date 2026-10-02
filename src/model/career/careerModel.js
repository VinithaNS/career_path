const mongoose = require("mongoose");

const careerSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    subCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "SubCategory" },
    careerName: { type: String, required: true },
    careerCode: { type: String, required: true, unique: true },
    shortDescription: { type: String },
    description: { type: String },
    careerImage: { type: String, default: "" },
    eligibility: { type: String },
    educationRequired: [{ type: String }],
    requiredSkills: [{ type: String }],
    jobRoles: [{ type: String }],
    averageSalary: { type: String },
    salaryRange: {
      min: { type: Number },
      max: { type: Number }
    },
    careerScope: { type: String },
    relatedCourses: [{ type: String }],
    relatedCertifications: [{ type: String }],
    displayOrder: { type: Number, default: 1 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Career", careerSchema);
