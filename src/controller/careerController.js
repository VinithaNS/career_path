const Career = require("../model/career/careerModel");

exports.createCareer = async (req, res) => {
  try {
    const career = await Career.create(req.body);
    res.status(201).json(career);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllCareers = async (req, res) => {
  try {
    const careers = await Career.find({ isActive: true }).sort({
      displayOrder: 1
    });
    res.json(careers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFeaturedCareers = async (req, res) => {
  try {
    const careers = await Career.find({ isFeatured: true, isActive: true });
    res.json(careers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchCareers = async (req, res) => {
  try {
    const q = req.query.search || "";
    const careers = await Career.find({
      $or: [
        { careerName: { $regex: q, $options: "i" } },
        { careerCode: { $regex: q, $options: "i" } },
        { jobRoles: { $regex: q, $options: "i" } },
        { requiredSkills: { $regex: q, $options: "i" } }
      ],
      isActive: true
    });
    res.json(careers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCareerById = async (req, res) => {
  try {
    const career = await Career.findById(req.params.id);
    if (!career) return res.status(404).json({ message: "Career not found" });
    res.json(career);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCareer = async (req, res) => {
  try {
    const updated = await Career.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteCareer = async (req, res) => {
  try {
    await Career.findByIdAndDelete(req.params.id);
    res.json({ message: "Career deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
