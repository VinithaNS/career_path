const Career = require("../model/career/careerModel");
const College = require("../model/college/collegeModel");
const GovernmentExam = require("../model/exam/governmentExamModel");

const getHomeData = async (req, res) => {
  try {
    const [careerCount, collegeCount, examCount, careers] = await Promise.all([
      Career.countDocuments(),
      College.countDocuments(),
      GovernmentExam.countDocuments(),
      Career.find({ isActive: true })
        .select("careerName careerCode categoryId imageUrl isFeatured")
        .sort({ displayOrder: 1 })
        .limit(12)
        .lean()
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          careers: careerCount,
          colleges: collegeCount,
          exams: examCount
        },
        careers
      }
    });
  } catch (error) {
    console.error("Home API Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load home page data"
    });
  }
};

module.exports = {
  getHomeData
};
