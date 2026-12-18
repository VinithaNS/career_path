const mongoose = require("mongoose");
const CareerRoadmap = require("../model/career/careerRoadmapModel");
const Career = require("../model/career/careerModel");

const normalizeLabel = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\b(career|roadmap|path|guide|complete)\b/g, " ")
    .replace(/\b(developer|development)\b/g, "dev")
    .replace(/\b(engineer|engineering)\b/g, "eng")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const scoreRoadmapMatch = (roadmap, careerNames = []) => {
  const titleNorm = normalizeLabel(roadmap?.title);
  const slugNorm = normalizeLabel(roadmap?.slug);
  const rawTitle = String(roadmap?.title || "").toLowerCase();
  if (!titleNorm && !slugNorm) return 0;

  let bestScore = 0;

  for (const name of careerNames.filter(Boolean)) {
    const rawName = String(name).trim().toLowerCase();
    const targetNorm = normalizeLabel(name);
    if (!targetNorm) continue;

    if (titleNorm === targetNorm || slugNorm === targetNorm) {
      bestScore = Math.max(bestScore, 100);
      continue;
    }

    if (rawTitle.includes(rawName) || titleNorm.includes(targetNorm)) {
      bestScore = Math.max(bestScore, 70);
      continue;
    }

    const targetTokens = targetNorm.split(" ").filter((t) => t.length >= 2);
    const titleTokens = new Set(titleNorm.split(" ").filter(Boolean));
    if (
      targetTokens.length > 0 &&
      targetTokens.every((token) => titleTokens.has(token))
    ) {
      bestScore = Math.max(bestScore, 55);
    }
  }

  return bestScore;
};

exports.createRoadmap = async (req, res) => {
  try {
    const roadmap = await CareerRoadmap.create(req.body);
    res.status(201).json(roadmap);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllRoadmaps = async (req, res) => {
  try {
    const roadmaps = await CareerRoadmap.find({ isActive: { $ne: false } })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    res.json(roadmaps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRoadmapByTitle = async (req, res) => {
  try {
    const title = String(req.query.title || "").trim();
    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Title query parameter is required" });
    }

    const activeRoadmaps = await CareerRoadmap.find({
      isActive: { $ne: false }
    })
      .select("-__v")
      .lean();

    let bestMatch = null;
    let bestScore = 0;

    for (const rm of activeRoadmaps) {
      const score = scoreRoadmapMatch(rm, [title]);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = rm;
      }
    }

    if (bestMatch && bestScore >= 45) {
      return res.json({ success: true, data: bestMatch });
    }

    // Fallback: resolve matching Career by name/jobRole, then find its linked roadmap
    const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchedCareer = await Career.findOne({
      isActive: { $ne: false },
      $or: [
        { careerName: { $regex: new RegExp(escaped, "i") } },
        { jobRoles: { $regex: new RegExp(escaped, "i") } }
      ]
    })
      .select("_id careerName jobRoles")
      .lean();

    if (matchedCareer) {
      const linked = await CareerRoadmap.findOne({
        careerId: matchedCareer._id,
        isActive: { $ne: false }
      }).lean();
      if (linked) {
        return res.json({ success: true, data: linked });
      }
    }

    return res.status(404).json({
      success: false,
      message: `No exact roadmap found for "${title}"`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRoadmapByCareerId = async (req, res) => {
  try {
    const { careerId } = req.params;
    const requestedName = String(req.query.name || "").trim();

    if (mongoose.Types.ObjectId.isValid(careerId)) {
      let roadmap = await CareerRoadmap.findOne({
        careerId,
        isActive: { $ne: false }
      }).lean();

      if (!roadmap) {
        roadmap = await CareerRoadmap.findOne({
          _id: careerId,
          isActive: { $ne: false }
        }).lean();
      }

      if (roadmap) {
        return res.json(roadmap);
      }
    }

    const careerDoc = mongoose.Types.ObjectId.isValid(careerId)
      ? await Career.findById(careerId)
          .select("careerName jobRoles")
          .lean()
      : null;

    const candidateNames = [
      careerDoc?.careerName,
      requestedName,
      ...(Array.isArray(careerDoc?.jobRoles) ? careerDoc.jobRoles.slice(0, 3) : [])
    ].filter(Boolean);

    if (candidateNames.length > 0) {
      const activeRoadmaps = await CareerRoadmap.find({
        isActive: { $ne: false }
      })
        .select("-__v")
        .lean();

      let bestMatch = null;
      let bestScore = 0;

      for (const rm of activeRoadmaps) {
        const primaryScore = scoreRoadmapMatch(rm, [
          careerDoc?.careerName,
          requestedName
        ]);
        const roleScore =
          primaryScore > 0
            ? primaryScore
            : Math.min(scoreRoadmapMatch(rm, candidateNames), 45);
        const finalScore = Math.max(primaryScore, roleScore);

        if (finalScore > bestScore) {
          bestScore = finalScore;
          bestMatch = rm;
        }
      }

      if (bestMatch && bestScore >= 45) {
        return res.json(bestMatch);
      }
    }

    return res
      .status(404)
      .json({ message: "Exact roadmap not found for this career" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRoadmapById = async (req, res) => {
  try {
    const roadmap = await CareerRoadmap.findById(req.params.id);
    if (!roadmap) return res.status(404).json({ message: "Roadmap not found" });
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateRoadmap = async (req, res) => {
  try {
    const updated = await CareerRoadmap.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteRoadmap = async (req, res) => {
  try {
    await CareerRoadmap.findByIdAndDelete(req.params.id);
    res.json({ message: "Roadmap deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
