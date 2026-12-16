const CareerRoadmap = require("../model/career/careerRoadmapModel");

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

exports.getRoadmapByCareerId = async (req, res) => {
  try {
    let roadmap = await CareerRoadmap.findOne({
      careerId: req.params.careerId,
      isActive: true
    });
    if (!roadmap) {
      roadmap = await CareerRoadmap.findById(req.params.careerId);
      if (!roadmap)
        return res
          .status(404)
          .json({ message: "Roadmap not found for this career" });
    }
    res.json(roadmap);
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
