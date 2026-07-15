const router = require("express").Router();
const c = require("../controllers/admin.controller");
const { protect, restrictTo } = require("../middleware/auth");

router.use(protect, restrictTo("admin"));
router.get("/stats", c.stats);
router.get("/users", c.listUsers);
router.patch("/users/:id/role", c.setUserRole);
router.delete("/users/:id", c.deleteUser);
router.get("/reservations", c.allReservations);

module.exports = router;
