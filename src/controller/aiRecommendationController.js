const AIRecommendation = require("../model/ai/aiRecommendationModel");

exports.createRecommendation = async (req, res) => {
  try {
    const rec = await AIRecommendation.create(req.body);
    res.status(201).json(rec);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getLatestByStudent = async (req, res) => {
  try {
    const rec = await AIRecommendation.findOne({
      studentId: req.params.studentId
    })
      .populate("careerRecommendations.career")
      .sort({ createdAt: -1 });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRecommendationById = async (req, res) => {
  try {
    const rec = await AIRecommendation.findById(req.params.id).populate(
      "careerRecommendations.career"
    );
    if (!rec)
      return res.status(404).json({ message: "Recommendation not found" });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
