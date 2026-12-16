const mongoose = require("mongoose");

const dashboardTaskSchema = new mongoose.Schema(
  {
    ownerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    ownerRole: {
      type: String,
      enum: ["student", "parent", "teacher", "counselor", "admin"],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    subtitle: {
      type: String,
      trim: true,
      default: ""
    },
    taskType: {
      type: String,
      enum: ["task", "assignment", "followup", "reminder"],
      default: "task"
    },
    dueDate: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ["Pending", "Scheduled", "Completed"],
      default: "Pending"
    },
    className: {
      type: String,
      trim: true,
      default: ""
    },
    pendingCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

dashboardTaskSchema.index({ ownerUser: 1, ownerRole: 1, status: 1 });

const counselingSessionSchema = new mongoose.Schema(
  {
    counselorUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    studentUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    gradeLevel: {
      type: String,
      trim: true,
      default: "10th Grade"
    },
    topic: {
      type: String,
      required: true,
      trim: true
    },
    concernCategory: {
      type: String,
      enum: [
        "Career Confusion",
        "Exam Stress",
        "Stream Selection",
        "Low Motivation",
        "Others"
      ],
      default: "Career Confusion"
    },
    sessionStatus: {
      type: String,
      enum: ["Completed", "Scheduled", "Cancelled"],
      default: "Scheduled"
    },
    scheduledAt: {
      type: Date,
      default: Date.now
    },
    followUpDate: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    },
    reportGenerated: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

counselingSessionSchema.index({ counselorUser: 1, scheduledAt: -1 });
counselingSessionSchema.index({ counselorUser: 1, sessionStatus: 1 });

const DashboardTask =
  mongoose.models.DashboardTask ||
  mongoose.model("DashboardTask", dashboardTaskSchema);

const CounselingSession =
  mongoose.models.CounselingSession ||
  mongoose.model("CounselingSession", counselingSessionSchema);

module.exports = {
  DashboardTask,
  CounselingSession
};
