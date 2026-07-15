const Coupon = require("../models/Coupon");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

exports.list = catchAsync(async (_, res) => res.json(await Coupon.find()));
exports.create = catchAsync(async (req, res) => res.status(201).json(await Coupon.create(req.body)));
exports.update = catchAsync(async (req, res) => {
  const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!c) throw new AppError("Not found", 404);
  res.json(c);
});
exports.remove = catchAsync(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); res.status(204).end(); });

exports.validate = catchAsync(async (req, res) => {
  const c = await Coupon.findOne({ code: req.params.code.toUpperCase(), isActive: true });
  if (!c) throw new AppError("Invalid", 404);
  if (c.expiresAt && c.expiresAt < new Date()) throw new AppError("Expired", 400);
  res.json(c);
});
