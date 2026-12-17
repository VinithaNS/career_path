const mongoose = require("mongoose");

const diplomaCourseSchema = new mongoose.Schema(
  {
    courseName: {
      type: String,
      required: true,
      trim: true
    },

    courseCode: {
      type: String,
      required: false,
      unique: true,
      uppercase: true,
      trim: true
    },

    // Main diploma category
    categoryName: {
      type: String,
      required: true,
      trim: true
    },

    categoryCode: {
      type: String,
      required: false,
      uppercase: true,
      trim: true
    },

    stream: {
      type: String,
      default: "Engineering & Technology"
    },

    duration: {
      type: String,
      default: "3 Years"
    },

    shortDescription: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    eligibility: {
      type: String,
      required: true
    },

    skills: {
      type: [String],
      default: []
    },

    directJobRoles: {
      type: [String],
      default: []
    },

    careerOptions: {
      type: [String],
      default: []
    },

    colleges: {
      type: [String],
      default: []
    },

    lateralEntryScope: {
      eligibleForDirectSecondYearBE: {
        type: Boolean,
        default: false
      },

      degreeBranches: {
        type: [String],
        default: []
      }
    },

    averageSalary: {
      type: String,
      default: null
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

module.exports = mongoose.model("DiplomaCourse", diplomaCourseSchema);
