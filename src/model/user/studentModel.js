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
