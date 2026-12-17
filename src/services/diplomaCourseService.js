const mongoose = require("mongoose");
const DiplomaCourse = require("../model/core/diplomaCourseModel");
const DegreeCourse = require("../model/core/degreeCourseModel");
const Career = require("../model/career/careerModel");
const CareerRoadmap = require("../model/career/careerRoadmapModel");

const escapeRegex = (value) =>
  String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildKeywordPatterns = (values = []) => {
  const stopWords = new Set([
    "diploma",
    "engineering",
    "technology",
    "and",
    "for",
    "with",
    "in",
    "of",
    "the",
    "b.e",
    "b.e.",
    "b.tech",
    "b.tech.",
    "junior",
    "technician",
    "assistant",
    "specialist"
  ]);

  const keywords = new Set();

  values.filter(Boolean).forEach((entry) => {
    const cleaned = String(entry)
      .replace(/^diploma\s+in\s+/i, "")
      .replace(/^b\.?e\.?\s+|^b\.?tech\.?\s+/i, "")
      .trim();

    if (cleaned.length >= 3) {
      keywords.add(cleaned);
    }

    cleaned
      .split(/[\s,&/()-]+/)
      .map((word) => word.trim())
      .filter((word) => word.length >= 4 && !stopWords.has(word.toLowerCase()))
      .forEach((word) => keywords.add(word));
  });

  return Array.from(keywords)
    .slice(0, 8)
    .map((kw) => new RegExp(escapeRegex(kw), "i"));
};

const normalizeDiplomaPayload = (data = {}) => {
  const payload = { ...data };
  if (payload.courseCode) {
    payload.courseCode = String(payload.courseCode).trim().toUpperCase();
  }
  if (payload.categoryCode) {
    payload.categoryCode = String(payload.categoryCode).trim().toUpperCase();
  }
  if (
    (!Array.isArray(payload.careerOptions) ||
      payload.careerOptions.length === 0) &&
    Array.isArray(payload.directJobRoles) &&
    payload.directJobRoles.length > 0
  ) {
    payload.careerOptions = [...payload.directJobRoles];
  }
  return payload;
};

const getAllDiplomaCourses = async ({
  categoryName,
  categoryCode,
  stream,
  lateralOnly,
  search
} = {}) => {
  const query = { isActive: true };

  if (categoryName && categoryName !== "All") {
    query.categoryName = new RegExp(`^${escapeRegex(categoryName.trim())}$`, "i");
  }
  if (categoryCode && categoryCode !== "All") {
    query.categoryCode = String(categoryCode).trim().toUpperCase();
  }
  if (stream && stream !== "All") {
    query.stream = new RegExp(`^${escapeRegex(stream.trim())}$`, "i");
  }
  if (lateralOnly === true || lateralOnly === "true") {
    query["lateralEntryScope.eligibleForDirectSecondYearBE"] = true;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [
      { courseName: regex },
      { courseCode: regex },
      { categoryName: regex },
      { categoryCode: regex },
      { stream: regex },
      { shortDescription: regex },
      { skills: regex },
      { directJobRoles: regex },
      { careerOptions: regex }
    ];
  }

  return await DiplomaCourse.find(query)
    .sort({ createdAt: -1, displayOrder: 1, _id: -1 })
    .lean();
};

const getDiplomaCategoriesSummary = async () => {
  return await DiplomaCourse.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$categoryName",
        categoryCode: { $first: "$categoryCode" },
        count: { $sum: 1 },
        minOrder: { $min: "$displayOrder" }
      }
    },
    { $sort: { minOrder: 1, _id: 1 } },
    {
      $project: {
        _id: 0,
        categoryName: "$_id",
        categoryCode: 1,
        count: 1
      }
    }
  ]);
};

const getDiplomaCourseById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const diploma = await DiplomaCourse.findById(id).lean();
  if (!diploma) return null;

  const branchTerms = [
    diploma.categoryName,
    diploma.stream,
    diploma.courseName,
    ...(diploma.lateralEntryScope?.degreeBranches || [])
  ];
  const careerTerms = [
    ...(diploma.careerOptions || []),
    ...(diploma.directJobRoles || []),
    diploma.courseName,
    diploma.categoryName,
    diploma.stream,
    ...(diploma.skills || [])
  ];
  const roadmapTerms = [
    diploma.courseName,
    ...(diploma.lateralEntryScope?.degreeBranches || []),
    ...(diploma.careerOptions || []),
    ...(diploma.directJobRoles || []),
    diploma.categoryName,
    diploma.stream
  ];

  const degreePatterns = buildKeywordPatterns(branchTerms);
  const careerPatterns = buildKeywordPatterns(careerTerms);
  const roadmapPatterns = buildKeywordPatterns(roadmapTerms);

  const [relatedDegreeCourses, relatedCareers, relatedRoadmaps] =
    await Promise.all([
      degreePatterns.length > 0
        ? DegreeCourse.find({
            isActive: true,
            $or: [
              { courseName: { $in: degreePatterns } },
              { categoryName: { $in: degreePatterns } }
            ]
          })
            .select("courseName courseCode degreeType categoryName duration")
            .limit(6)
            .lean()
        : [],
      careerPatterns.length > 0
        ? Career.find({
            isActive: true,
            $or: [
              { careerName: { $in: careerPatterns } },
              { jobRoles: { $in: careerPatterns } },
              { requiredSkills: { $in: careerPatterns } }
            ]
          })
            .select(
              "careerName careerCode shortDescription averageSalary jobRoles"
            )
            .limit(6)
            .lean()
        : [],
      roadmapPatterns.length > 0
        ? CareerRoadmap.find({
            isActive: true,
            $or: [
              { title: { $in: roadmapPatterns } },
              { recommendedCourses: { $in: roadmapPatterns } },
              { requiredSkills: { $in: roadmapPatterns } }
            ]
          })
            .select("title slug duration description")
            .limit(6)
            .lean()
        : []
    ]);

  return {
    ...diploma,
    relatedDegreeCourses,
    relatedCareers,
    relatedRoadmaps
  };
};

const createDiplomaCourse = async (diplomaData) => {
  const payload = normalizeDiplomaPayload(diplomaData);
  return await DiplomaCourse.create(payload);
};

const createBulkDiplomaCourses = async (diplomaList = []) => {
  const operations = diplomaList.map((item) => {
    const payload = normalizeDiplomaPayload(item);
    return {
      updateOne: {
        filter: { courseCode: payload.courseCode },
        update: { $set: payload },
        upsert: true
      }
    };
  });

  if (operations.length === 0) {
    return { insertedCount: 0, modifiedCount: 0, upsertedCount: 0 };
  }

  return await DiplomaCourse.bulkWrite(operations, { ordered: false });
};

const updateDiplomaCourse = async (id, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  const payload = normalizeDiplomaPayload(updateData);
  return await DiplomaCourse.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  }).lean();
};

const deleteDiplomaCourse = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return await DiplomaCourse.findByIdAndDelete(id).lean();
};

module.exports = {
  getAllDiplomaCourses,
  getDiplomaCategoriesSummary,
  getDiplomaCourseById,
  createDiplomaCourse,
  createBulkDiplomaCourses,
  updateDiplomaCourse,
  deleteDiplomaCourse
};
