const AssessmentAttempt = require("../model/assessment/assessmentAttemptModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");
const { computeAttemptScoring } = require("./assessmentAttemptController");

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

    const existing = await AssessmentResult.findOne({ attemptId })
      .populate("assessment", "title passingScore")
      .lean();
    if (existing) {
      return res.status(200).json({ success: true, data: existing });
    }

    const attempt = await AssessmentAttempt.findById(attemptId).lean();
    if (!attempt) {
      return res
        .status(404)
        .json({ success: false, message: "Attempt not found" });
    }

    const scoring = await computeAttemptScoring(attempt);
    const created = await AssessmentResult.create({
      attemptId,
      studentId: req.user.id,
      assessment: attempt.assessmentId,
      totalQuestions: scoring.totalQuestions,
      correctAnswers: scoring.correctCount,
      wrongAnswers: scoring.wrongAnswers,
      skippedQuestions: scoring.skippedQuestions,
      score: scoring.totalScore,
      percentage: scoring.percentage,
      passingScore: scoring.passingScore,
      passed: scoring.passed,
      resultStatus: scoring.resultStatus,
      recommendedStream: scoring.recommendedStream,
      streamScores: scoring.streamScores
    });

    const populated = await AssessmentResult.findById(created._id)
      .populate("assessment", "title passingScore")
      .lean();

    return res.status(201).json({ success: true, data: populated });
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
