const mongoose = require("mongoose");
const Reservation = require("../models/Reservation");
const Room = require("../models/Room");
const Hotel = require("../models/Hotel");
const Coupon = require("../models/Coupon");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { sendEmail, templates } = require("../services/email.service");
const { notify } = require("../services/notification.service");

function daysBetween(a, b) { return Math.max(1, Math.ceil((new Date(b) - new Date(a)) / 86400000)); }

exports.create = catchAsync(async (req, res) => {
  const { hotelId, roomId, roomNumber, checkIn, checkOut, guests, couponCode } = req.body;
  const room = await Room.findById(roomId);
  if (!room) throw new AppError("Room not found", 404);
  const hotel = await Hotel.findById(hotelId);
  if (!hotel) throw new AppError("Hotel not found", 404);

  const rn = room.roomNumbers.find(r => r.number === roomNumber);
  if (!rn) throw new AppError("Room number not found", 404);
  const start = new Date(checkIn), end = new Date(checkOut);
  if (rn.unavailableDates.some(d => d >= start && d <= end))
    throw new AppError("Selected dates unavailable", 400);

  const nights = daysBetween(checkIn, checkOut);
  let totalPrice = room.price * nights;
  let discount = 0, couponDoc = null;

  if (couponCode) {
    couponDoc = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!couponDoc) throw new AppError("Invalid coupon", 400);
    if (couponDoc.expiresAt && couponDoc.expiresAt < new Date()) throw new AppError("Coupon expired", 400);
    if (couponDoc.usageLimit && couponDoc.usedCount >= couponDoc.usageLimit) throw new AppError("Coupon limit reached", 400);
    if (totalPrice < couponDoc.minAmount) throw new AppError("Below min amount", 400);
    discount = couponDoc.type === "percent" ? (totalPrice * couponDoc.value) / 100 : couponDoc.value;
    if (couponDoc.maxDiscount) discount = Math.min(discount, couponDoc.maxDiscount);
    totalPrice = Math.max(0, totalPrice - discount);
  }

  const reservation = await Reservation.create({
    user: req.user._id, hotel: hotelId, room: roomId, roomNumber,
    checkIn: start, checkOut: end, guests, totalPrice, discount,
    coupon: couponDoc?._id,
  });

  const dates = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) dates.push(new Date(d));
  rn.unavailableDates.push(...dates);
  await room.save();

  if (couponDoc) { couponDoc.usedCount += 1; await couponDoc.save(); }

  const t = templates.bookingConfirmation(req.user.name, reservation);
  sendEmail({ to: req.user.email, ...t });
  await notify(req.app, req.user._id, { title: "Booking created", message: `Reservation #${reservation._id}`, type: "booking" });

  res.status(201).json(reservation);
});

exports.myReservations = catchAsync(async (req, res) => {
  const page = +req.query.page || 1, limit = +req.query.limit || 20;
  const [data, total] = await Promise.all([
    Reservation.find({ user: req.user._id }).populate("hotel room").sort("-createdAt").skip((page - 1) * limit).limit(limit),
    Reservation.countDocuments({ user: req.user._id }),
  ]);
  res.json({ page, limit, total, data });
});

exports.get = catchAsync(async (req, res) => {
  const r = await Reservation.findById(req.params.id).populate("hotel room user");
  if (!r) throw new AppError("Not found", 404);
  if (req.user.role !== "admin" && String(r.user._id) !== String(req.user._id))
    throw new AppError("Forbidden", 403);
  res.json(r);
});

exports.cancel = catchAsync(async (req, res) => {
  const r = await Reservation.findById(req.params.id);
  if (!r) throw new AppError("Not found", 404);
  if (String(r.user) !== String(req.user._id) && req.user.role !== "admin")
    throw new AppError("Forbidden", 403);
  r.status = "cancelled";
  await r.save();
  await notify(req.app, r.user, { title: "Booking cancelled", message: `#${r._id}`, type: "booking" });
  res.json(r);
});
