const AssessmentAttempt = require("../model/assessment/assessmentAttemptModel");
const AssessmentQuestion = require("../model/assessment/assessmentQuestionModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");

exports.startAttempt = async (req, res) => {
  try {
    const { assessmentId } = req.body;
    const attempt = await AssessmentAttempt.create({
      studentId: req.user.id,
      assessmentId,
      answers: []
    });
    res.status(201).json(attempt);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.submitAnswer = async (req, res) => {
  try {
    const { questionId, selectedAnswer } = req.body;
    const attempt = await AssessmentAttempt.findById(req.params.attemptId);
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });

    const existingIndex = attempt.answers.findIndex(
      (a) => a.questionId.toString() === questionId
    );
    if (existingIndex > -1) {
      attempt.answers[existingIndex].selectedAnswer = selectedAnswer;
    } else {
      attempt.answers.push({ questionId, selectedAnswer });
    }

    await attempt.save();
    res.json({ message: "Answer saved", attempt });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.completeAttempt = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findById(req.params.attemptId);
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });

    const questions = await AssessmentQuestion.find({
      assessment: attempt.assessmentId
    });
    let totalScore = 0;
    let correctCount = 0;

    questions.forEach((q) => {
      const studentAns = attempt.answers.find(
        (a) => a.questionId.toString() === q._id.toString()
      );
      if (studentAns && studentAns.selectedAnswer === q.correctAnswer) {
        totalScore += q.marks;
        correctCount += 1;
      }
    });

    const percentage =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    attempt.isCompleted = true;
    attempt.score = totalScore;
    attempt.percentage = percentage;
    await attempt.save();

    const result = await AssessmentResult.create({
      attemptId: attempt._id,
      studentId: req.user.id,
      assessment: attempt.assessmentId,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      wrongAnswers: questions.length - correctCount,
      percentage,
      passed: percentage >= 40
    });

    res.json({ message: "Assessment completed", attempt, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttemptById = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findById(
      req.params.attemptId
    ).populate("assessmentId");
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    res.json(attempt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttemptsByStudent = async (req, res) => {
  try {
    const attempts = await AssessmentAttempt.find({
      studentId: req.params.studentId
    });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAttemptByAssessment = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findOne({
      assessmentId: req.params.assessmentId,
      studentId: req.user.id
    }).sort({ createdAt: -1 });
    res.json(attempt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
