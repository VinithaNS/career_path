const mongoose = require("mongoose");

const topCompanySchema = new mongoose.Schema(
  {
    rank: { type: Number, required: true },
    name: { type: String, required: true, trim: true },
    sector: {
      type: String,
      required: true,
      enum: [
        "IT / Software",
        "Banking / Finance",
        "Pharma / Healthcare",
        "Automobile",
        "FMCG / Retail",
        "Energy / Power",
        "Telecom",
        "Construction / Infra",
        "Chemicals",
        "Aerospace / Defence",
        "Logistics / Ports"
      ]
    },
    keyJobRoles: [{ type: String, required: true }],
    requiredSkills: [{ type: String, required: true }],
    qualifications: [{ type: String }], // e.g., 'Diploma in Mechanical', 'B.E CSE', 'B.Sc'
    careersUrl: { type: String },
    marketCapCategory: {
      type: String,
      enum: ["Mega Cap", "Large Cap", "Mid Cap"],
      default: "Large Cap"
    },
    logoUrl: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("TopCompany", topCompanySchema);
