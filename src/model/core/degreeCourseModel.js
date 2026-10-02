const mongoose = require("mongoose");

const degreeCourseSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    courseName: { type: String, required: true },
    courseCode: { type: String, required: true },
    shortDescription: { type: String },
    description: { type: String },
    degreeType: { type: String, default: "UG" },
    duration: { type: String },
    eligibility: { type: String },
    admissionProcess: { type: String },
    subjects: [{ type: String }],
    skills: [{ type: String }],
    careerOptions: [{ type: String }],
    colleges: [{ type: mongoose.Schema.Types.ObjectId, ref: "College" }],
    averageSalary: { type: String },
    jobRoles: [{ type: String }],
    higherStudies: [{ type: String }],
    imageUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("DegreeCourse", degreeCourseSchema);
