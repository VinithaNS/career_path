const AssessmentQuestion = require("../model/assessment/assessmentQuestionModel");

exports.createQuestion = async (req, res) => {
  try {
    const question = await AssessmentQuestion.create(req.body);
    return res.status(201).json({ success: true, data: question });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean();
    return res.json({ success: true, data: questions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getQuestionsByAssessmentId = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find({
      assessment: req.params.assessmentId,
      isActive: true
    })
      .select("-correctAnswer -explanation")
      .sort({ displayOrder: 1 })
      .lean();
    return res.json({ success: true, data: questions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getQuestionById = async (req, res) => {
  try {
    const question = await AssessmentQuestion.findById(req.params.id).lean();
    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }
    return res.json({ success: true, data: question });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    const updated = await AssessmentQuestion.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).lean();
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    await AssessmentQuestion.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Question deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
