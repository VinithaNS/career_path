const NodeCache = require("node-cache");

const apiCache = new NodeCache({
  stdTTL: 30,
  checkperiod: 30,
  useClones: false
});

const CACHEABLE_PREFIXES = [
  "/api/home-page",
  "/api/categories",
  "/api/subcategories",
  "/api/careers",
  "/api/career-roadmaps",
  "/api/diploma-courses",
  "/api/degree-courses",
  "/api/skills",
  "/api/skill-roadmaps",
  "/api/certifications",
  "/api/projects",
  "/api/government-exams",
  "/api/exam-eligibilities",
  "/api/exam-syllabus",
  "/api/colleges",
  "/api/college-courses",
  "/api/college-reviews",
  "/api/college-comparisons",
  "/api/resource-categories",
  "/api/resources",
  "/api/assessments",
  "/api/assessment-categories",
  "/api/departments",
  "/api/education-paths",
  "/api/subjects",
  "/api/group-subjects",
  "/api/tenth-streams",
  "/api/top-companies",
  "/api/course-videos"
];

const CACHE_CONTROL_HEADER = "public, max-age=120, stale-while-revalidate=300";

const getMatchingPrefix = (url = "") => {
  const path = url.split("?")[0];
  return CACHEABLE_PREFIXES.find(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
};

const invalidatePrefix = (prefix) => {
  const keys = apiCache
    .keys()
    .filter(
      (key) =>
        key.startsWith(`api:${prefix}`) ||
        key.startsWith("api:/api/home-page")
    );
  if (keys.length > 0) {
    apiCache.del(keys);
  }
};

/**
 * Global cache-aside middleware for public read-only catalog GET endpoints.
 * Automatically invalidates cached entries when write operations succeed.
 */
const apiCacheMiddleware = (req, res, next) => {
  const prefix = getMatchingPrefix(req.originalUrl || req.url);
  if (!prefix) {
    return next();
  }

  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    res.on("finish", () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        invalidatePrefix(prefix);
      }
    });
    return next();
  }

  if (req.method !== "GET" || req.query?.nocache === "true") {
    return next();
  }

  const cacheKey = `api:${req.originalUrl || req.url}`;
  const cached = apiCache.get(cacheKey);
  if (cached !== undefined) {
    res.set("Cache-Control", CACHE_CONTROL_HEADER);
    res.set("X-Cache", "HIT");
    return res.json(cached);
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300 && body !== undefined) {
      apiCache.set(cacheKey, body);
      res.set("Cache-Control", CACHE_CONTROL_HEADER);
      res.set("X-Cache", "MISS");
    }
    return originalJson(body);
  };

  return next();
};

module.exports = apiCacheMiddleware;
