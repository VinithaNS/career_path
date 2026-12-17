const diplomaCourseService = require("../services/diplomaCourseService");

const getAllDiplomaCourses = async (req, res) => {
  try {
    const diplomas = await diplomaCourseService.getAllDiplomaCourses({
      categoryName: req.query.categoryName,
      categoryCode: req.query.categoryCode,
      stream: req.query.stream,
      lateralOnly: req.query.lateralOnly,
      search: req.query.search || req.query.q
    });

    return res.status(200).json({
      success: true,
      count: diplomas.length,
      data: diplomas
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getDiplomaCategoriesSummary = async (req, res) => {
  try {
    const categories = await diplomaCourseService.getDiplomaCategoriesSummary();
    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getDiplomasByCategory = async (req, res) => {
  try {
    const value = decodeURIComponent(req.params.categoryName || "").trim();
    const isCode = /^[A-Z0-9]{2,8}$/.test(value);
    const diplomas = await diplomaCourseService.getAllDiplomaCourses(
      isCode ? { categoryCode: value } : { categoryName: value }
    );

    return res.status(200).json({
      success: true,
      count: diplomas.length,
      data: diplomas
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getDiplomaCourseById = async (req, res) => {
  try {
    const diploma = await diplomaCourseService.getDiplomaCourseById(
      req.params.id
    );
    if (!diploma) {
      return res.status(404).json({
        success: false,
        message: "Diploma Course not found"
      });
    }
    return res.status(200).json({
      success: true,
      data: diploma
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const createDiplomaCourse = async (req, res) => {
  try {
    if (Array.isArray(req.body)) {
      const result = await diplomaCourseService.createBulkDiplomaCourses(
        req.body
      );
      return res.status(201).json({
        success: true,
        data: result
      });
    }

    const diploma = await diplomaCourseService.createDiplomaCourse(req.body);
    return res.status(201).json({
      success: true,
      data: diploma
    });
  } catch (error) {
    if (error?.code === 11000) {
      const dupField = Object.keys(error.keyPattern || error.keyValue || {})[0] || "courseCode";
      const dupValue =
        error.keyValue?.[dupField] ?? req.body?.[dupField] ?? "";
      return res.status(409).json({
        success: false,
        field: dupField,
        message: `Diploma with ${dupField} "${dupValue}" already exists.`
      });
    }
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const createBulkDiplomaCourses = async (req, res) => {
  try {
    const items = Array.isArray(req.body)
      ? req.body
      : Array.isArray(req.body?.courses)
        ? req.body.courses
        : [];

    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide a non-empty array of diploma courses."
      });
    }

    const result = await diplomaCourseService.createBulkDiplomaCourses(items);
    return res.status(201).json({
      success: true,
      data: result
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const updateDiplomaCourse = async (req, res) => {
  try {
    const updated = await diplomaCourseService.updateDiplomaCourse(
      req.params.id,
      req.body
    );
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Diploma Course not found"
      });
    }
    return res.status(200).json({
      success: true,
      data: updated
    });
  } catch (error) {
    const status = error?.code === 11000 ? 409 : 400;
    return res.status(status).json({
      success: false,
      message: error.message
    });
  }
};

const deleteDiplomaCourse = async (req, res) => {
  try {
    const deleted = await diplomaCourseService.deleteDiplomaCourse(
      req.params.id
    );
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Diploma Course not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Diploma Course deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllDiplomaCourses,
  getDiplomaCategoriesSummary,
  getDiplomasByCategory,
  getDiplomaCourseById,
  createDiplomaCourse,
  createBulkDiplomaCourses,
  updateDiplomaCourse,
  deleteDiplomaCourse
};
