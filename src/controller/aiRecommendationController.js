const mongoose = require("mongoose");
const AIRecommendation = require("../model/ai/aiRecommendationModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");
const Career = require("../model/career/careerModel");
const CareerRoadmap = require("../model/career/careerRoadmapModel");
const Skill = require("../model/skill/skillModel");

const escapeRegex = (str = "") =>
  str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildStudentIdCandidates = (paramId, authUserId) => {
  const candidates = [];
  if (paramId && mongoose.Types.ObjectId.isValid(paramId)) {
    candidates.push(paramId);
  }
  if (authUserId && mongoose.Types.ObjectId.isValid(authUserId)) {
    candidates.push(authUserId);
  }
  return [...new Set(candidates.map(String))];
};

exports.createRecommendation = async (req, res) => {
  try {
    const authUserId = req.user?.id;
    const targetStudentId =
      (authUserId && mongoose.Types.ObjectId.isValid(authUserId) && authUserId) ||
      req.body?.studentId;

    if (!targetStudentId || !mongoose.Types.ObjectId.isValid(targetStudentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid studentId is required" });
    }

    // If caller passes explicit careerRecommendations, save directly
    if (
      Array.isArray(req.body?.careerRecommendations) &&
      req.body.careerRecommendations.length > 0
    ) {
      const created = await AIRecommendation.create({
        ...req.body,
        studentId: targetStudentId
      });
      const populated = await AIRecommendation.findById(created._id)
        .populate("careerRecommendations.career")
        .lean();
      return res.status(201).json({ success: true, data: populated });
    }

    // Otherwise dynamically generate recommendations from AssessmentResult + Career/Roadmap/Skill collections
    const candidateIds = buildStudentIdCandidates(
      req.body?.studentId,
      authUserId
    );
    let assessmentResult = null;
    if (
      req.body?.assessmentResultId &&
      mongoose.Types.ObjectId.isValid(req.body.assessmentResultId)
    ) {
      assessmentResult = await AssessmentResult.findById(
        req.body.assessmentResultId
      )
        .populate("assessment", "title description passingScore")
        .lean();
    } else {
      assessmentResult = await AssessmentResult.findOne({
        studentId: { $in: candidateIds }
      })
        .populate("assessment", "title description passingScore")
        .sort({ createdAt: -1 })
        .lean();
    }

    const careers = await Career.find({ isActive: { $ne: false } })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(20)
      .lean();

    if (!careers.length) {
      return res.status(404).json({
        success: false,
        message: "No active careers found in database to generate recommendations"
      });
    }

    const streamHint = String(
      req.body?.preferredStream ||
        req.body?.careerName ||
        assessmentResult?.recommendedStream ||
        assessmentResult?.assessment?.title ||
        ""
    ).trim();

    const keywords = streamHint
      .toLowerCase()
      .split(/[\s,/&-]+/)
      .filter((w) => w.length >= 3);

    const scoredCareers = careers.map((career) => {
      const hay = `${career.careerName || ""} ${career.description || ""} ${(career.jobRoles || []).join(" ")} ${(career.requiredSkills || []).join(" ")}`.toLowerCase();
      const keywordHits = keywords.filter((kw) => hay.includes(kw)).length;
      const baseScore = Number(assessmentResult?.percentage) || 72;
      const matchPercentage = Math.min(
        98,
        Math.max(58, Math.round(baseScore * 0.75 + keywordHits * 8 + (career.isFeatured ? 6 : 0)))
      );
      return { career, keywordHits, matchPercentage };
    });

    scoredCareers.sort(
      (a, b) =>
        b.keywordHits - a.keywordHits || b.matchPercentage - a.matchPercentage
    );

    const topMatches = scoredCareers.slice(0, 3);
    const topCareer = topMatches[0]?.career;
    const scorePct = Number(assessmentResult?.percentage ?? 0);

    const careerRecommendations = topMatches.map(
      ({ career, matchPercentage }) => {
        const skills = Array.isArray(career.requiredSkills)
          ? career.requiredSkills
          : [];
        const strengths =
          scorePct >= 65
            ? skills.slice(0, 2)
            : ["Analytical Aptitude", "Foundation Readiness"];
        const skillsToDevelop =
          scorePct >= 65 ? skills.slice(2, 5) : skills.slice(0, 4);

        return {
          career: career._id,
          matchPercentage,
          reason: `Aligned with ${
            assessmentResult?.recommendedStream ||
            assessmentResult?.assessment?.title ||
            "your assessment profile"
          }${scorePct ? ` (${scorePct}% score)` : ""}.`,
          strengths:
            strengths.length > 0 ? strengths : ["Core Problem Solving"],
          skillsToDevelop:
            skillsToDevelop.length > 0
              ? skillsToDevelop
              : ["Domain Practice", "Project Building"]
        };
      }
    );

    const recommendedSkillsSet = new Set();
    careerRecommendations.forEach((item) => {
      item.skillsToDevelop.forEach((s) => recommendedSkillsSet.add(s));
    });
    const recommendedSkills = [...recommendedSkillsSet].slice(0, 8);

    const matchedRoadmap = topCareer
      ? await CareerRoadmap.findOne({
          $or: [
            { career: topCareer._id },
            { careerId: topCareer._id },
            {
              title: {
                $regex: new RegExp(escapeRegex(topCareer.careerName || ""), "i")
              }
            }
          ]
        }).lean()
      : null;

    let suggestedLearningPath = [];
    if (matchedRoadmap?.steps?.length) {
      suggestedLearningPath = matchedRoadmap.steps
        .slice(0, 5)
        .map(
          (step, i) =>
            `Step ${step.stepNumber || i + 1}: ${step.title || step.description}`
        );
    } else {
      const dbSkills = await Skill.find({ isActive: { $ne: false } })
        .select("skillName")
        .limit(5)
        .lean();
      suggestedLearningPath = dbSkills.map(
        (s, i) => `Step ${i + 1}: Master ${s.skillName}`
      );
    }

    const studentStrengths =
      scorePct >= 60
        ? [
            "Strong analytical & problem-solving foundation",
            ...(topCareer?.requiredSkills?.slice(0, 2) || [])
          ]
        : ["Growth mindset & readiness to build core fundamentals"];

    const overallRecommendation = `Based on ${
      assessmentResult?.assessment?.title || "your assessment"
    }${scorePct ? ` (${scorePct}%)` : ""}${
      assessmentResult?.recommendedStream
        ? ` and recommended stream "${assessmentResult.recommendedStream}"`
        : ""
    }, ${topCareer?.careerName || "your top matched career"} is your strongest path forward. Focus on building ${recommendedSkills.slice(0, 3).join(", ") || "core domain skills"} to bridge key skill gaps.`;

    const created = await AIRecommendation.create({
      studentId: targetStudentId,
      assessmentResultId: assessmentResult?._id,
      careerRecommendations,
      overallRecommendation,
      studentStrengths,
      recommendedSkills,
      suggestedLearningPath,
      aiGenerated: true
    });

    const populated = await AIRecommendation.findById(created._id)
      .populate("careerRecommendations.career")
      .lean();

    return res.status(201).json({ success: true, data: populated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getLatestByStudent = async (req, res) => {
  try {
    const candidateIds = buildStudentIdCandidates(
      req.params.studentId,
      req.user?.id
    );
    const rec = await AIRecommendation.findOne({
      studentId: { $in: candidateIds }
    })
      .populate("careerRecommendations.career")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: rec || null });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRecommendationsByStudent = async (req, res) => {
  try {
    const candidateIds = buildStudentIdCandidates(
      req.params.studentId,
      req.user?.id
    );
    const list = await AIRecommendation.find({
      studentId: { $in: candidateIds }
    })
      .populate("careerRecommendations.career")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: list });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRecommendationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid recommendation ID" });
    }
    const rec = await AIRecommendation.findById(req.params.id)
      .populate("careerRecommendations.career")
      .lean();
    if (!rec) {
      return res
        .status(404)
        .json({ success: false, message: "Recommendation not found" });
    }
    return res.json({ success: true, data: rec });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
