const College = require("../model/college/collegeModel");

exports.createCollege = async (req, res) => {
  try {
    const college = await College.create(req.body);
    res.status(201).json(college);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllColleges = async (req, res) => {
  try {
    const colleges = await College.find({ isActive: true });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchColleges = async (req, res) => {
  try {
    const q = req.query.search || "";
    const colleges = await College.find({
      $or: [
        { collegeName: { $regex: q, $options: "i" } },
        { city: { $regex: q, $options: "i" } },
        { state: { $regex: q, $options: "i" } }
      ],
      isActive: true
    });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCollegesByState = async (req, res) => {
  try {
    const colleges = await College.find({
      state: req.params.state,
      isActive: true
    });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCollegesByCity = async (req, res) => {
  try {
    const colleges = await College.find({
      city: req.params.city,
      isActive: true
    });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) return res.status(404).json({ message: "College not found" });
    res.json(college);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCollege = async (req, res) => {
  try {
    const updated = await College.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteCollege = async (req, res) => {
  try {
    await College.findByIdAndDelete(req.params.id);
    res.json({ message: "College deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
