const AssessmentQuestion = require("../model/assessment/assessmentQuestionModel");

exports.createQuestion = async (req, res) => {
  try {
    const question = await AssessmentQuestion.create(req.body);
    res.status(201).json(question);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find({ isActive: true });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getQuestionsByAssessmentId = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find({
      assessment: req.params.assessmentId,
      isActive: true
    }).select("-correctAnswer -explanation");
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getQuestionById = async (req, res) => {
  try {
    const question = await AssessmentQuestion.findById(req.params.id);
    if (!question)
      return res.status(404).json({ message: "Question not found" });
    res.json(question);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    const updated = await AssessmentQuestion.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    await AssessmentQuestion.findByIdAndDelete(req.params.id);
    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
