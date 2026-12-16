const College = require("../model/college/collegeModel");

exports.createCollege = async (req, res) => {
  try {
    const college = await College.create(req.body);
    return res.status(201).json({
      success: true,
      message: "College created successfully",
      data: college
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllColleges = async (req, res) => {
  try {
    const colleges = await College.find({ isActive: { $ne: false } })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.searchColleges = async (req, res) => {
  try {
    const q = String(req.query.search || "").trim();
    const filter = { isActive: { $ne: false } };
    if (q) {
      filter.$or = [
        { collegeName: { $regex: q, $options: "i" } },
        { city: { $regex: q, $options: "i" } },
        { state: { $regex: q, $options: "i" } },
        { affiliation: { $regex: q, $options: "i" } }
      ];
    }
    const colleges = await College.find(filter)
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCollegesByState = async (req, res) => {
  try {
    const colleges = await College.find({
      state: req.params.state,
      isActive: { $ne: false }
    })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCollegesByCity = async (req, res) => {
  try {
    const colleges = await College.find({
      city: req.params.city,
      isActive: { $ne: false }
    })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id)
      .populate({
        path: "courses",
        select: "courseName courseType duration annualFees",
        options: { lean: true }
      })
      .select("-__v")
      .lean();
    if (!college) {
      return res
        .status(404)
        .json({ success: false, message: "College not found" });
    }
    return res.json({
      success: true,
      data: college
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCollege = async (req, res) => {
  try {
    const updated = await College.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    }).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "College not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteCollege = async (req, res) => {
  try {
    await College.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "College deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
