const EleventhGroup = require("../model/core/eleventhGroupModel");

exports.createGroup = async (req, res) => {
  try {
    const group = await EleventhGroup.create(req.body);
    res.status(201).json(group);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllGroups = async (req, res) => {
  try {
    const groups = await EleventhGroup.find({ isActive: true }).sort({
      displayOrder: 1
    });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getGroupById = async (req, res) => {
  try {
    const group = await EleventhGroup.findById(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found" });
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getGroupsByCategory = async (req, res) => {
  try {
    const groups = await EleventhGroup.find({
      categoryId: req.params.categoryId,
      isActive: true
    });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateGroup = async (req, res) => {
  try {
    const updated = await EleventhGroup.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    await EleventhGroup.findByIdAndDelete(req.params.id);
    res.json({ message: "Eleventh group deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
