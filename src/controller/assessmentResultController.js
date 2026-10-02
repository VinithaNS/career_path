const AssessmentResult = require("../model/assessment/assessmentResultModel");

exports.createResult = async (req, res) => {
  try {
    const { attemptId } = req.body;
    const result = await AssessmentResult.create({
      attemptId,
      studentId: req.user.id
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getResultsByStudent = async (req, res) => {
  try {
    const results = await AssessmentResult.find({
      studentId: req.params.studentId
    }).populate("assessment");
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getLatestResultByStudent = async (req, res) => {
  try {
    const result = await AssessmentResult.findOne({
      studentId: req.params.studentId
    })
      .populate("assessment")
      .sort({ createdAt: -1 });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getResultByAssessmentId = async (req, res) => {
  try {
    const result = await AssessmentResult.findOne({
      assessment: req.params.assessmentId
    }).sort({ createdAt: -1 });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getResultById = async (req, res) => {
  try {
    const result = await AssessmentResult.findById(req.params.id).populate(
      "assessment"
    );
    if (!result) return res.status(404).json({ message: "Result not found" });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
