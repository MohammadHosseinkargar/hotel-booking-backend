const router = require("express").Router();
const c = require("../controllers/review.controller");
const { protect } = require("../middleware/auth");

router.get("/hotel/:hotelId", c.listForHotel);
router.post("/hotel/:hotelId", protect, c.create);
router.delete("/:id", protect, c.remove);

module.exports = router;
