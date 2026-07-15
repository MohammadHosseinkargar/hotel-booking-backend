const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { sendEmail, templates } = require("../services/email.service");

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const signRefresh = (id) => jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d" });

exports.register = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new AppError("Email already used", 400);
  const user = await User.create({ name, email, password, role: role === "hotel_owner" ? "hotel_owner" : "user" });
  const t = templates.welcome(name);
  sendEmail({ to: email, ...t });
  res.status(201).json({ token: signToken(user._id), refreshToken: signRefresh(user._id), user: { id: user._id, name, email, role: user.role } });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) throw new AppError("Invalid credentials", 401);
  res.json({ token: signToken(user._id), refreshToken: signRefresh(user._id), user: { id: user._id, name: user.name, email, role: user.role } });
});

exports.refresh = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError("Refresh token required", 400);
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  res.json({ token: signToken(decoded.id) });
});

exports.me = catchAsync(async (req, res) => res.json({ user: req.user }));
