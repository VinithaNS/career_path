const Assessment = require("../model/assessment/assessmentModel");

exports.createAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Assessment created successfully",
      data: assessment
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getActiveAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({
      isActive: true,
      isPublished: true
    })
      .populate("category", "categoryName icon")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: assessments });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ isActive: true })
      .populate("category", "categoryName icon")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: assessments });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAssessmentById = async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id)
      .populate("category", "categoryName icon")
      .lean();
    if (!assessment) {
      return res
        .status(404)
        .json({ success: false, message: "Assessment not found" });
    }
    return res.json({ success: true, data: assessment });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.publishAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findByIdAndUpdate(
      req.params.id,
      { isPublished: true },
      { new: true }
    ).lean();
    if (!assessment) {
      return res
        .status(404)
        .json({ success: false, message: "Assessment not found" });
    }
    return res.json({
      success: true,
      message: "Assessment published",
      data: assessment
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAssessment = async (req, res) => {
  try {
    const updated = await Assessment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Assessment not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteAssessment = async (req, res) => {
  try {
    await Assessment.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Assessment deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
