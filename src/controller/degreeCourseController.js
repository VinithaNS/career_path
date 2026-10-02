const DegreeCourse = require("../model/core/degreeCourseModel");

exports.createCourse = async (req, res) => {
  try {
    const course = await DegreeCourse.create(req.body);
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllCourses = async (req, res) => {
  try {
    const courses = await DegreeCourse.find({ isActive: true }).populate(
      "colleges"
    );
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchCourses = async (req, res) => {
  try {
    const q = req.query.search || "";
    const courses = await DegreeCourse.find({
      $or: [
        { courseName: { $regex: q, $options: "i" } },
        { courseCode: { $regex: q, $options: "i" } }
      ],
      isActive: true
    }).populate("colleges");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCoursesByCategory = async (req, res) => {
  try {
    const courses = await DegreeCourse.find({
      categoryId: req.params.categoryId,
      isActive: true
    }).populate("colleges");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const course = await DegreeCourse.findById(req.params.id).populate(
      "colleges"
    );
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const updated = await DegreeCourse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    await DegreeCourse.findByIdAndDelete(req.params.id);
    res.json({ message: "Degree course deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
