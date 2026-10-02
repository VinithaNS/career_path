const GovernmentExam = require("../model/exam/governmentExamModel");

exports.createExam = async (req, res) => {
  try {
    const exam = await GovernmentExam.create(req.body);
    res.status(201).json(exam);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllExams = async (req, res) => {
  try {
    const exams = await GovernmentExam.find({ isActive: true });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchExams = async (req, res) => {
  try {
    const q = req.query.search || "";
    const exams = await GovernmentExam.find({
      $or: [
        { examName: { $regex: q, $options: "i" } },
        { examCode: { $regex: q, $options: "i" } },
        { conductingAuthority: { $regex: q, $options: "i" } }
      ],
      isActive: true
    });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getExamById = async (req, res) => {
  try {
    const exam = await GovernmentExam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    res.json(exam);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateExam = async (req, res) => {
  try {
    const updated = await GovernmentExam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteExam = async (req, res) => {
  try {
    await GovernmentExam.findByIdAndDelete(req.params.id);
    res.json({ message: "Exam deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
