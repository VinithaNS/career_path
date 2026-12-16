const mongoose = require("mongoose");
const Career = require("../model/career/careerModel");

const escapeRegex = (str = "") =>
  str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.createCareer = async (req, res) => {
  try {
    const career = await Career.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Career created successfully",
      data: career
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllCareers = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: { $ne: false } })
      .populate("categoryId", "name")
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: careers.length,
      data: careers
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFeaturedCareers = async (req, res) => {
  try {
    const careers = await Career.find({
      isFeatured: true,
      isActive: { $ne: false }
    })
      .populate("categoryId", "name")
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: careers.length,
      data: careers
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.searchCareers = async (req, res) => {
  try {
    const q = String(req.query.search || "").trim();
    const filter = { isActive: { $ne: false } };
    if (q) {
      filter.$or = [
        { careerName: { $regex: q, $options: "i" } },
        { careerCode: { $regex: q, $options: "i" } },
        { jobRoles: { $regex: q, $options: "i" } },
        { requiredSkills: { $regex: q, $options: "i" } }
      ];
    }
    const careers = await Career.find(filter)
      .populate("categoryId", "name")
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: careers.length,
      data: careers
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCareerById = async (req, res) => {
  try {
    const idOrName = req.params.id;
    let career;

    if (mongoose.Types.ObjectId.isValid(idOrName) && idOrName.length === 24) {
      career = await Career.findById(idOrName).select("-__v").lean();
    } else {
      career = await Career.findOne({
        careerName: {
          $regex: new RegExp(`^${escapeRegex(decodeURIComponent(idOrName))}$`, "i")
        }
      })
        .select("-__v")
        .lean();
    }

    if (!career) {
      return res
        .status(404)
        .json({ success: false, message: "Career not found" });
    }
    return res.json({ success: true, data: career });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCareer = async (req, res) => {
  try {
    const updated = await Career.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    }).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Career not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteCareer = async (req, res) => {
  try {
    await Career.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Career deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
