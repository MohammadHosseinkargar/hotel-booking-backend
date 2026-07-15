const router = require("express").Router();
const upload = require("../middleware/upload");
const { protect } = require("../middleware/auth");
const c = require("../controllers/upload.controller");

router.post("/images", protect, upload.array("images", 10), c.uploadImages);

module.exports = router;
