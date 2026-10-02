const mongoose = require("mongoose");

const careerPathSchema = new mongoose.Schema(
  {
    eleventhGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EleventhGroup",
      required: true
    },

    degreeCourse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DegreeCourse",
      required: true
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
  eleventhGroup: 1,
  degreeCourse: 1,
  career: 1
});

module.exports = mongoose.model("CareerPath", careerPathSchema);
