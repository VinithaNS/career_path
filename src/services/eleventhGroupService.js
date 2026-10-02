const EleventhGroup = require("../model/core/eleventhGroupModel.js");

// Create a new 11th Group
const createEleventhGroup = async (groupData) => {
  const existingGroup = await EleventhGroup.findOne({
    $or: [{ slug: groupData.slug }, { title: groupData.title }]
  });

  if (existingGroup) {
    const error = new Error(
      "An 11th group with this title or slug already exists"
    );
    error.statusCode = 400;
    throw error;
  }

  const group = new EleventhGroup(groupData);
  return await group.save();
};

// Fetch all 11th Groups with optional search, filtering, and pagination
const getAllEleventhGroups = async (query = {}) => {
  const { search, badge, page = 1, limit = 10, sort = "createdAt" } = query;

  const filter = {};
  if (badge) {
    filter.badge = badge;
  }
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { subjects: { $in: [new RegExp(search, "i")] } }
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [groups, total] = await Promise.all([
    EleventhGroup.find(filter)
      .populate("courses", "title code duration degreeType")
      .populate("careers", "title slug earningPotential")
      .sort({ [sort]: -1 })
      .skip(skip)
      .limit(Number(limit)),
    EleventhGroup.countDocuments(filter)
  ]);

  return {
    groups,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

// Fetch single group by MongoDB _id or Slug
const getEleventhGroupById = async (idOrSlug) => {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const filter = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };

  const group = await EleventhGroup.findOne(filter)
    .populate({
      path: "courses",
      populate: { path: "colleges", select: "name city state rating" }
    })
    .populate({
      path: "careers",
      populate: { path: "jobRoles.roadmapId", select: "title duration" }
    });

  if (!group) {
    const error = new Error("11th Group stream not found");
    error.statusCode = 404;
    throw error;
  }

  return group;
};

// Update group by ID
const updateEleventhGroup = async (id, updateData) => {
  const updatedGroup = await EleventhGroup.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  )
    .populate("courses", "title code duration")
    .populate("careers", "title slug");

  if (!updatedGroup) {
    const error = new Error("11th Group stream not found to update");
    error.statusCode = 404;
    throw error;
  }

  return updatedGroup;
};

// Delete group by ID
const deleteEleventhGroup = async (id) => {
  const deletedGroup = await EleventhGroup.findByIdAndDelete(id);

  if (!deletedGroup) {
    const error = new Error("11th Group stream not found to delete");
    error.statusCode = 404;
    throw error;
  }

  return deletedGroup;
};

module.exports = {
  createEleventhGroup,
  getAllEleventhGroups,
  getEleventhGroupById,
  updateEleventhGroup,
  deleteEleventhGroup
};
