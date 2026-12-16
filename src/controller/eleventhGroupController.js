const EleventhGroup = require("../model/core/eleventhGroupModel");
const {
  streamCache,
  invalidateEleventhGroupCache
} = require("../utils/streamCache");

const LIST_PROJECTION =
  "groupName groupCode subjects imageUrl displayOrder categoryId";
const CACHE_CONTROL_HEADER = "public, max-age=300, stale-while-revalidate=600";

exports.createGroup = async (req, res) => {
  try {
    const group = await EleventhGroup.create(req.body);
    invalidateEleventhGroupCache();
    res.status(201).json(group);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const fetchActiveGroups = async (req, res) => {
  try {
    const hasPagination = req.query.page !== undefined;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const cacheKey = hasPagination
      ? `eleventh:active:p${page}:l${limit}`
      : "eleventh:active:all";

    const cached = streamCache.get(cacheKey);
    if (cached) {
      res.set("Cache-Control", CACHE_CONTROL_HEADER);
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }

    const filter = { isActive: true };
    let payload;

    if (hasPagination) {
      const skip = (page - 1) * limit;
      const [groups, total] = await Promise.all([
        EleventhGroup.find(filter)
          .select(LIST_PROJECTION)
          .sort({ displayOrder: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        EleventhGroup.countDocuments(filter)
      ]);
      payload = {
        data: groups,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } else {
      payload = await EleventhGroup.find(filter)
        .select(LIST_PROJECTION)
        .sort({ displayOrder: 1 })
        .lean();
    }

    streamCache.set(cacheKey, payload);
    res.set("Cache-Control", CACHE_CONTROL_HEADER);
    res.set("X-Cache", "MISS");
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getAllGroups = fetchActiveGroups;
exports.getActiveEleventhGroups = fetchActiveGroups;

exports.getGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `eleventh:detail:${id}`;
    const cached = streamCache.get(cacheKey);

    if (cached) {
      res.set("Cache-Control", CACHE_CONTROL_HEADER);
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }

    const group = await EleventhGroup.findById(id).select("-__v").lean();
    if (!group) return res.status(404).json({ message: "Group not found" });

    streamCache.set(cacheKey, group);
    res.set("Cache-Control", CACHE_CONTROL_HEADER);
    res.set("X-Cache", "MISS");
    return res.json(group);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getGroupsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const cacheKey = `eleventh:cat:${categoryId}`;
    const cached = streamCache.get(cacheKey);

    if (cached) {
      res.set("Cache-Control", CACHE_CONTROL_HEADER);
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }

    const groups = await EleventhGroup.find({
      categoryId,
      isActive: true
    })
      .select(LIST_PROJECTION)
      .sort({ displayOrder: 1 })
      .lean();

    streamCache.set(cacheKey, groups);
    res.set("Cache-Control", CACHE_CONTROL_HEADER);
    res.set("X-Cache", "MISS");
    return res.json(groups);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.updateGroup = async (req, res) => {
  try {
    const updated = await EleventhGroup.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return res.status(404).json({ message: "Group not found" });
    invalidateEleventhGroupCache(req.params.id);
    return res.json(updated);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const deleted = await EleventhGroup.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ message: "Group not found" });
    invalidateEleventhGroupCache(req.params.id);
    return res.json({ message: "Eleventh group deleted successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
