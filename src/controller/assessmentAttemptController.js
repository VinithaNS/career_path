const Assessment = require("../model/assessment/assessmentModel");
const AssessmentAttempt = require("../model/assessment/assessmentAttemptModel");
const AssessmentQuestion = require("../model/assessment/assessmentQuestionModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");

const STREAM_LABELS = {
  science: "11th Science (PCM / PCB)",
  commerce: "11th Commerce & Business",
  arts: "11th Arts & Humanities",
  diploma: "Polytechnic / Vocational Diploma"
};

const computeAttemptScoring = async (attempt) => {
  const [questions, assessmentDoc] = await Promise.all([
    AssessmentQuestion.find({
      assessment: attempt.assessmentId,
      isActive: true
    }).lean(),
    Assessment.findById(attempt.assessmentId).lean()
  ]);

  let totalScore = 0;
  let correctCount = 0;
  let answeredCount = 0;
  const streamScores = { science: 0, commerce: 0, arts: 0, diploma: 0 };

  const answerMap = new Map(
    (attempt.answers || []).map((a) => [String(a.questionId), a.selectedAnswer])
  );

  questions.forEach((q) => {
    const selected = answerMap.get(String(q._id));
    if (selected === undefined || selected === null || selected === "") {
      return;
    }
    answeredCount += 1;

    const matchedOption = (q.options || []).find(
      (opt) => opt.optionValue === selected
    );
    const optTag = matchedOption?.streamTag;
    const qTag = q.streamTag;

    if (selected === q.correctAnswer) {
      totalScore += q.marks || 1;
      correctCount += 1;
      if (qTag && streamScores[qTag] !== undefined) {
        streamScores[qTag] += q.marks || 1;
      }
    }

    if (optTag && streamScores[optTag] !== undefined) {
      streamScores[optTag] += 1;
    }
  });

  const totalQuestions = questions.length;
  const skippedQuestions = Math.max(totalQuestions - answeredCount, 0);
  const wrongAnswers = Math.max(answeredCount - correctCount, 0);
  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passingScore = assessmentDoc?.passingScore ?? 40;
  const passed = percentage >= passingScore;
  const resultStatus = passed ? "Passed" : "Needs Improvement";

  const topStreamEntry = Object.entries(streamScores).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const recommendedStream =
    topStreamEntry && topStreamEntry[1] > 0
      ? STREAM_LABELS[topStreamEntry[0]]
      : percentage >= 60
        ? STREAM_LABELS.science
        : STREAM_LABELS.diploma;

  return {
    totalScore,
    totalQuestions,
    correctCount,
    wrongAnswers,
    skippedQuestions,
    percentage,
    passingScore,
    passed,
    resultStatus,
    streamScores,
    recommendedStream
  };
};

exports.startAttempt = async (req, res) => {
  try {
    const { assessmentId } = req.body;
    const attempt = await AssessmentAttempt.create({
      studentId: req.user.id,
      assessmentId,
      answers: []
    });
    return res.status(201).json({ success: true, data: attempt });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.submitAnswer = async (req, res) => {
  try {
    const { questionId, selectedAnswer } = req.body;
    const attempt = await AssessmentAttempt.findById(req.params.attemptId);
    if (!attempt) {
      return res
        .status(404)
        .json({ success: false, message: "Attempt not found" });
    }

    const existingIndex = attempt.answers.findIndex(
      (a) => a.questionId.toString() === questionId
    );
    if (existingIndex > -1) {
      attempt.answers[existingIndex].selectedAnswer = selectedAnswer;
    } else {
      attempt.answers.push({ questionId, selectedAnswer });
    }

    await attempt.save();
    return res.json({
      success: true,
      message: "Answer saved",
      data: attempt
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const createOrGetResultForAttempt = async (attempt, studentId) => {
  const existing = await AssessmentResult.findOne({ attemptId: attempt._id })
    .populate("assessment", "title passingScore")
    .lean();
  if (existing) {
    return { result: existing, isNew: false };
  }

  const scoring = await computeAttemptScoring(attempt);
  const payload = {
    attemptId: attempt._id,
    studentId,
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
  };

  let created;
  try {
    created = await AssessmentResult.create(payload);
  } catch (err) {
    const isStaleAttemptIndex =
      err?.code === 11000 &&
      (err?.keyPattern?.attempt !== undefined ||
        String(err?.message || "").includes("attempt_1"));

    if (!isStaleAttemptIndex) {
      throw err;
    }

    await AssessmentResult.collection.dropIndex("attempt_1").catch(() => {});
    created = await AssessmentResult.create(payload);
  }

  const populated = await AssessmentResult.findById(created._id)
    .populate("assessment", "title passingScore")
    .lean();

  return { result: populated || created, isNew: true };
};

exports.completeAttempt = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findById(req.params.attemptId);
    if (!attempt) {
      return res
        .status(404)
        .json({ success: false, message: "Attempt not found" });
    }

    const scoring = await computeAttemptScoring(attempt);
    attempt.isCompleted = true;
    attempt.score = scoring.totalScore;
    attempt.percentage = scoring.percentage;
    await attempt.save();

    const { result } = await createOrGetResultForAttempt(attempt, req.user.id);

    return res.json({
      success: true,
      message: "Assessment completed",
      data: { attempt, result }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttemptById = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findById(req.params.attemptId)
      .populate("assessmentId")
      .lean();
    if (!attempt) {
      return res
        .status(404)
        .json({ success: false, message: "Attempt not found" });
    }

    const formatted = {
      ...attempt,
      assessment: attempt.assessmentId,
      startedAt: attempt.createdAt,
      answers: (attempt.answers || []).map((a) => ({
        ...a,
        question: a.questionId
      }))
    };

    return res.json({ success: true, data: formatted });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttemptsByStudent = async (req, res) => {
  try {
    const attempts = await AssessmentAttempt.find({
      studentId: req.params.studentId
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: attempts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttemptByAssessment = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findOne({
      assessmentId: req.params.assessmentId,
      studentId: req.user.id
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: attempt });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.computeAttemptScoring = computeAttemptScoring;
exports.createOrGetResultForAttempt = createOrGetResultForAttempt;
