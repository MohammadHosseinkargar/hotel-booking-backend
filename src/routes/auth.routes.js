const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const c = require("../controllers/auth.controller");

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties: { name: {type: string}, email: {type: string}, password: {type: string}, role: {type: string} }
 *     responses: { 201: { description: Created } }
 */
router.post("/register",
  body("email").isEmail(), body("password").isLength({ min: 6 }), body("name").notEmpty(),
  validate, c.register);

/**
 * @openapi
 * /api/auth/login:
 *   post: { tags: [Auth], summary: Login, responses: { 200: { description: OK } } }
 */
router.post("/login", body("email").isEmail(), body("password").notEmpty(), validate, c.login);
router.post("/refresh", c.refresh);
router.get("/me", protect, c.me);

module.exports = router;
