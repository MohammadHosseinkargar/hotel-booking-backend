const { cacheGet, cacheSet } = require("../config/redis");

exports.cache = (ttl = 300) => async (req, res, next) => {
  if (req.method !== "GET") return next();
  const key = `cache:${req.originalUrl}`;
  const hit = await cacheGet(key);
  if (hit) return res.json(hit);
  const originalJson = res.json.bind(res);
  res.json = (body) => { cacheSet(key, body, ttl); return originalJson(body); };
  next();
};
