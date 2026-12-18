const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: "", trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    mobile: { type: String, default: "", trim: true },
    avatarUrl: { type: String, default: "" },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["student", "parent", "teacher", "counselor", "admin"],
      default: "student"
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
