const Room = require("../models/Room");
const Reservation = require("../models/Reservation");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

exports.list = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.hotel) filter.hotel = req.query.hotel;
  const rooms = await Room.find(filter);
  res.json(rooms);
});

exports.get = catchAsync(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new AppError("Not found", 404);
  res.json(room);
});

exports.create = catchAsync(async (req, res) => {
  const room = await Room.create(req.body);
  res.status(201).json(room);
});

exports.update = catchAsync(async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!room) throw new AppError("Not found", 404);
  res.json(room);
});

exports.remove = catchAsync(async (req, res) => {
  await Room.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

exports.availability = catchAsync(async (req, res) => {
  const { from, to } = req.query;
  const room = await Room.findById(req.params.id);
  if (!room) throw new AppError("Not found", 404);
  const start = new Date(from), end = new Date(to);
  const availability = room.roomNumbers.map(rn => ({
    number: rn.number,
    available: !rn.unavailableDates.some(d => d >= start && d <= end),
  }));
  res.json({ room: room._id, from, to, availability });
});
