const NodeCache = require("node-cache");

// 10-minute TTL; skip cloning cached read payloads for low latency (do not mutate cached values)
const streamCache = new NodeCache({
  stdTTL: 600,
  checkperiod: 120,
  useClones: false
});

const invalidateEleventhGroupCache = (id = null) => {
  const keys = streamCache
    .keys()
    .filter((key) => key.startsWith("eleventh:"));
  if (id) {
    keys.push(`eleventh:detail:${id}`);
  }
  if (keys.length > 0) {
    streamCache.del(keys);
  }
};

module.exports = {
  streamCache,
  invalidateEleventhGroupCache
};
