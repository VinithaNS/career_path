const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    dateOfBirth: { type: String },
    gender: { type: String },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    schoolName: { type: String },
    currentClass: { type: String },
    board: { type: String },
    stream: { type: String },
    preferredSubjects: [{ type: String }],
    interests: [{ type: String }],
    careerGoals: [{ type: String }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
