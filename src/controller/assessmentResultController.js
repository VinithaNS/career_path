const AssessmentAttempt = require("../model/assessment/assessmentAttemptModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");
const { createOrGetResultForAttempt } = require("./assessmentAttemptController");

exports.createResult = async (req, res) => {
  try {
    const attemptId =
      typeof req.body === "string"
        ? req.body
        : req.body?.attemptId || req.params?.attemptId;

    if (!attemptId) {
      return res
        .status(400)
        .json({ success: false, message: "attemptId is required" });
    }

    const attempt = await AssessmentAttempt.findById(attemptId).lean();
    if (!attempt) {
      return res
        .status(404)
        .json({ success: false, message: "Attempt not found" });
    }

    const { result, isNew } = await createOrGetResultForAttempt(
      attempt,
      req.user.id
    );

    return res
      .status(isNew ? 201 : 200)
      .json({ success: true, data: result });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getResultsByStudent = async (req, res) => {
  try {
    const results = await AssessmentResult.find({
      studentId: req.params.studentId
    })
      .populate("assessment", "title passingScore")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: results });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getLatestResultByStudent = async (req, res) => {
  try {
    const result = await AssessmentResult.findOne({
      studentId: req.params.studentId
    })
      .populate("assessment", "title passingScore")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResultByAssessmentId = async (req, res) => {
  try {
    const result = await AssessmentResult.findOne({
      assessment: req.params.assessmentId
    })
      .populate("assessment", "title passingScore")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResultById = async (req, res) => {
  try {
    const result = await AssessmentResult.findById(req.params.id)
      .populate("assessment", "title passingScore")
      .lean();
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Result not found" });
    }
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
