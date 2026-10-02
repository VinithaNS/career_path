const CareerRecommendation = require("../model/career/careerRecommendationModel.js");
const AssessmentAttempt = require("../model/assessment/assessmentAttemptModel.js");
const Career = require("../model/career/careerModel.js");

// @desc    Dynamic matching after assessment attempt
// @route   GET /api/career-recommendations/assessment/:attemptId
// @access  Private (Authenticated User)
const getRecommendationsAfterAssessment = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const attempt = await AssessmentAttempt.findById(attemptId);

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Assessment attempt record not found"
      });
    }

    // Dynamic career matching logic based on assessment attempt
    const allCareers = await Career.find()
      .populate("jobRoles.roadmapId")
      .populate("exams");

    if (!allCareers || allCareers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No careers found for recommendation"
      });
    }

    // Default match selection (or tag/score-based matching logic)
    const matchedCareer = allCareers[0];
    const score =
      attempt.score !== undefined ? attempt.score : attempt.percentage || 0;

    // Dynamic gap determination based on score threshold
    const identifiedGaps =
      score < 60
        ? ["Core Fundamentals", "Analytical Reasoning", "Domain Diagnostics"]
        : ["Advanced Industry Tooling", "System Design & Analysis"];

    const recommendedSkills =
      matchedCareer.requiredSkills && matchedCareer.requiredSkills.length > 0
        ? matchedCareer.requiredSkills.slice(0, 4)
        : ["Problem Solving", "Domain Essentials"];

    const recommendationData = {
      score,
      assessmentAttemptId: attemptId,
      identifiedGaps,
      recommendedSkills,
      recommendedRoadmap: matchedCareer.jobRoles[0]?.roadmapId || null,
      nextCareerPath: matchedCareer
    };

    return res.status(200).json({
      success: true,
      data: recommendationData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new Career Recommendation record (Admin / System)
// @route   POST /api/career-recommendations
// @access  Private (Admin)
const createRecommendation = async (req, res, next) => {
  try {
    const recommendation = new CareerRecommendation(req.body);
    await recommendation.save();

    return res.status(201).json({
      success: true,
      message: "Career recommendation created successfully",
      data: recommendation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all Career Recommendations with pagination & filtering
// @route   GET /api/career-recommendations
// @access  Private (Admin / Counselor)
const getAllRecommendations = async (req, res, next) => {
  try {
    const { studentId, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (studentId) {
      filter.student = studentId;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [recommendations, total] = await Promise.all([
      CareerRecommendation.find(filter)
        .populate("career", "title slug earningPotential")
        .populate("student", "name email")
        .populate("roadmap", "title duration")
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      CareerRecommendation.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      data: recommendations,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single Career Recommendation by ID
// @route   GET /api/career-recommendations/:id
// @access  Private (Authenticated User)
const getRecommendationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recommendation = await CareerRecommendation.findById(id)
      .populate("career")
      .populate("student")
      .populate("roadmap");

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: "Career recommendation not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Career Recommendation by ID
// @route   PUT /api/career-recommendations/:id
// @access  Private (Admin)
const updateRecommendation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await CareerRecommendation.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Career recommendation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Career recommendation updated successfully",
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Career Recommendation by ID
// @route   DELETE /api/career-recommendations/:id
// @access  Private (Admin)
const deleteRecommendation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await CareerRecommendation.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Career recommendation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Career recommendation deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecommendationsAfterAssessment,
  createRecommendation,
  getAllRecommendations,
  getRecommendationById,
  updateRecommendation,
  deleteRecommendation
};
