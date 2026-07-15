const router = require("express").Router();
const c = require("../controllers/coupon.controller");
const { protect, restrictTo } = require("../middleware/auth");

router.get("/validate/:code", c.validate);
router.use(protect, restrictTo("admin"));
router.get("/", c.list);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
