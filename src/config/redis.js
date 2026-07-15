const Redis = require("ioredis");
const logger = require("../utils/logger");

const redis = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});
redis.on("error", (e) => logger.error("Redis error: " + e.message));
redis.connect().catch(() => logger.warn("Redis unavailable — cache disabled"));

async function cacheGet(key) {
  try { const v = await redis.get(key); return v ? JSON.parse(v) : null; } catch { return null; }
}
async function cacheSet(key, val, ttl = 300) {
  try { await redis.set(key, JSON.stringify(val), "EX", ttl); } catch {}
}
async function cacheDel(pattern) {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(keys);
  } catch {}
}

module.exports = { redis, cacheGet, cacheSet, cacheDel };
