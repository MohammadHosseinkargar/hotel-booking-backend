const router = require("express").Router();
const c = require("../controllers/reservation.controller");
const { protect } = require("../middleware/auth");

router.use(protect);
router.post("/", c.create);
router.get("/me", c.myReservations);
router.get("/:id", c.get);
router.patch("/:id/cancel", c.cancel);

module.exports = router;
