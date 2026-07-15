const router = require("express").Router();
const c = require("../controllers/room.controller");
const { protect, restrictTo } = require("../middleware/auth");

router.get("/", c.list);
router.get("/:id", c.get);
router.get("/:id/availability", c.availability);
router.post("/", protect, restrictTo("hotel_owner","admin"), c.create);
router.patch("/:id", protect, restrictTo("hotel_owner","admin"), c.update);
router.delete("/:id", protect, restrictTo("hotel_owner","admin"), c.remove);

module.exports = router;
