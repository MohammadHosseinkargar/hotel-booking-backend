const router = require("express").Router();
const c = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth");

router.post("/webhook", c.webhook);
router.post("/intent/:reservationId", protect, c.createIntent);

module.exports = router;
