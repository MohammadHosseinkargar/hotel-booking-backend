const router = require("express").Router();
const c = require("../controllers/hotel.controller");
const { protect, restrictTo } = require("../middleware/auth");
const { cache } = require("../middleware/cache");

/**
 * @openapi
 * /api/hotels:
 *   get:
 *     tags: [Hotels]
 *     summary: List hotels with search, filter and pagination
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses: { 200: { description: OK } }
 */
router.get("/", cache(120), c.list);
router.get("/nearby", c.nearby);
router.get("/:id", c.get);
router.post("/", protect, restrictTo("hotel_owner","admin"), c.create);
router.patch("/:id", protect, c.update);
router.delete("/:id", protect, c.remove);

module.exports = router;
