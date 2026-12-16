const GovernmentExam = require("../model/exam/governmentExamModel");

exports.createExam = async (req, res) => {
  try {
    const exam = await GovernmentExam.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Government exam created successfully",
      data: exam
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllExams = async (req, res) => {
  try {
    const exams = await GovernmentExam.find({ isActive: { $ne: false } })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: exams.length,
      data: exams
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.searchExams = async (req, res) => {
  try {
    const q = String(req.query.search || "").trim();
    const filter = { isActive: { $ne: false } };
    if (q) {
      filter.$or = [
        { examName: { $regex: q, $options: "i" } },
        { examCode: { $regex: q, $options: "i" } },
        { conductingAuthority: { $regex: q, $options: "i" } }
      ];
    }
    const exams = await GovernmentExam.find(filter)
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: exams.length,
      data: exams
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getExamById = async (req, res) => {
  try {
    const exam = await GovernmentExam.findById(req.params.id)
      .select("-__v")
      .lean();
    if (!exam) {
      return res
        .status(404)
        .json({ success: false, message: "Exam not found" });
    }
    return res.json({
      success: true,
      data: exam
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateExam = async (req, res) => {
  try {
    const updated = await GovernmentExam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Exam not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteExam = async (req, res) => {
  try {
    await GovernmentExam.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Exam deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
