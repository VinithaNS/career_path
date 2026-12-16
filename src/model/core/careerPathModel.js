const mongoose = require("mongoose");

const careerPathSchema = new mongoose.Schema(
  {
    pathType: {
      type: String,
      enum: ["academic", "diploma"],
      default: "academic"
    },
    tenthStream: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TenthStream",
      default: null
    },
    eleventhGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EleventhGroup",
      default: null
    },
    diplomaCourse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DiplomaCourse",
      default: null
    },
    degreeCourse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DegreeCourse",
      default: null
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Career",
      required: true
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skill"
      }
    ],
    roadmap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CareerRoadmap",
      default: null
    },
    milestones: [
      {
        stage: { type: String, trim: true },
        title: { type: String, trim: true },
        duration: { type: String, trim: true }
      }
    ],
    jobOutcome: {
      type: String,
      trim: true,
      default: ""
    },
    title: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    displayOrder: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

careerPathSchema.index({
  pathType: 1,
  eleventhGroup: 1,
  diplomaCourse: 1,
  degreeCourse: 1,
  career: 1
});

module.exports = mongoose.model("CareerPath", careerPathSchema);
