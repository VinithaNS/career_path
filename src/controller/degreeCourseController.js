const DegreeCourse = require("../model/core/degreeCourseModel");

const escapeRegex = (str = "") =>
  str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.createCourse = async (req, res) => {
  try {
    const course = await DegreeCourse.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Degree course created successfully",
      data: course
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllCourses = async (req, res) => {
  try {
    const courses = await DegreeCourse.find({ isActive: { $ne: false } })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.searchCourses = async (req, res) => {
  try {
    const q = String(req.query.search || "").trim();
    const filter = { isActive: { $ne: false } };
    if (q) {
      filter.$or = [
        { courseName: { $regex: q, $options: "i" } },
        { courseCode: { $regex: q, $options: "i" } },
        { categoryName: { $regex: q, $options: "i" } }
      ];
    }
    const courses = await DegreeCourse.find(filter)
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCourseByName = async (req, res) => {
  try {
    const name = String(req.query.name || "").trim();
    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Course name is required" });
    }
    const course = await DegreeCourse.findOne({
      courseName: { $regex: new RegExp(`^${escapeRegex(name)}$`, "i") },
      isActive: true
    })
      .select("-__v")
      .lean();

    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }
    return res.json({ success: true, data: course });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCoursesByCategory = async (req, res) => {
  try {
    const courses = await DegreeCourse.find({
      categoryId: req.params.categoryId,
      isActive: true
    })
      .select("-__v")
      .sort({ displayOrder: 1 })
      .lean();
    return res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const course = await DegreeCourse.findById(req.params.id)
      .select("-__v")
      .lean();
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }
    return res.json({ success: true, data: course });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const updated = await DegreeCourse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    await DegreeCourse.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Degree course deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get courses by category name string
exports.getCoursesByCategoryName = async (req, res) => {
  try {
    const rawCategory = req.params.categoryName || req.query.category;
    if (!rawCategory) {
      return res
        .status(400)
        .json({ success: false, message: "Category name is required" });
    }

    const categoryQuery = decodeURIComponent(rawCategory).trim();
    const flexiblePattern = escapeRegex(categoryQuery).replace(
      /\s+(and|&)\s+/gi,
      "\\s+(?:and|&)\\s+"
    );

    const regex = new RegExp(`^\\s*${flexiblePattern}\\s*$`, "i");
    const courses = await DegreeCourse.find({
      categoryName: regex,
      isActive: { $ne: false }
    })
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
