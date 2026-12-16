const Resource = require("../model/resource/resourceModel");

exports.createResource = async (req, res) => {
  try {
    const resource = await Resource.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Resource created successfully",
      data: resource
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllResources = async (req, res) => {
  try {
    const resources = await Resource.find({ isActive: { $ne: false } })
      .populate("category", "categoryName icon")
      .select("-__v")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
    return res.json({
      success: true,
      count: resources.length,
      data: resources
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFeaturedResources = async (req, res) => {
  try {
    const resources = await Resource.find({ isFeatured: true, isActive: true })
      .populate("category", "categoryName icon")
      .select("-__v")
      .sort({ displayOrder: 1 })
      .lean();
    return res.json({
      success: true,
      count: resources.length,
      data: resources
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResourcesByCategory = async (req, res) => {
  try {
    const resources = await Resource.find({
      category: req.params.categoryId,
      isActive: true
    })
      .populate("category", "categoryName icon")
      .select("-__v")
      .sort({ displayOrder: 1 })
      .lean();
    return res.json({
      success: true,
      count: resources.length,
      data: resources
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate("category", "categoryName icon")
      .select("-__v")
      .lean();
    if (!resource) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found" });
    }
    return res.json({
      success: true,
      data: resource
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateResource = async (req, res) => {
  try {
    const updated = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    }).lean();
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    return res.json({
      success: true,
      message: "Resource deleted successfully"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
