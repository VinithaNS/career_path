const mongoose = require("mongoose");

const degreeCourseSchema = new mongoose.Schema(
  {
    courseName: { type: String, required: true },
    courseCode: { type: String, required: true, unique: true },
    degreeType: { type: String, required: true },
    categoryName: {
      type: String,
      required: true,
      trim: true
    },
    duration: { type: String, default: "3-4 Years" },
    eligibility: { type: String },
    entranceExam: { type: String },
    shortDescription: { type: String },
    description: { type: String },
    careerOptions: [{ type: String }],
    displayOrder: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

degreeCourseSchema.index({ categoryName: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model("DegreeCourse", degreeCourseSchema);
