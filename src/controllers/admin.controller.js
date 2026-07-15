const User = require("../models/User");
const Hotel = require("../models/Hotel");
const Reservation = require("../models/Reservation");
const catchAsync = require("../utils/catchAsync");

exports.stats = catchAsync(async (_, res) => {
  const [users, hotels, reservations, revenueAgg] = await Promise.all([
    User.countDocuments(),
    Hotel.countDocuments(),
    Reservation.countDocuments(),
    Reservation.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
  ]);
  res.json({ users, hotels, reservations, revenue: revenueAgg[0]?.total || 0 });
});

exports.listUsers = catchAsync(async (req, res) => {
  const page = +req.query.page || 1, limit = +req.query.limit || 20;
  const [data, total] = await Promise.all([
    User.find().skip((page - 1) * limit).limit(limit),
    User.countDocuments(),
  ]);
  res.json({ page, limit, total, data });
});

exports.setUserRole = catchAsync(async (req, res) => {
  const u = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  res.json(u);
});

exports.deleteUser = catchAsync(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

exports.allReservations = catchAsync(async (req, res) => {
  const page = +req.query.page || 1, limit = +req.query.limit || 20;
  const [data, total] = await Promise.all([
    Reservation.find().populate("user hotel").sort("-createdAt").skip((page - 1) * limit).limit(limit),
    Reservation.countDocuments(),
  ]);
  res.json({ page, limit, total, data });
});
