const Hotel = require("../models/Hotel");
const APIFeatures = require("../utils/apiFeatures");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { cacheDel } = require("../config/redis");

exports.list = catchAsync(async (req, res) => {
  const feat = new APIFeatures(Hotel.find({ isActive: true }), req.query)
    .filter(["city","country","starRating","pricePerNight"])
    .search(["name","description","city"])
    .sort().fields().paginate();
  const [data, total] = await Promise.all([feat.query, Hotel.countDocuments(feat.filter_)]);
  res.json({ page: feat.page, limit: feat.limit, total, pages: Math.ceil(total / feat.limit), data });
});

exports.get = catchAsync(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw new AppError("Hotel not found", 404);
  res.json(hotel);
});

exports.create = catchAsync(async (req, res) => {
  const hotel = await Hotel.create({ ...req.body, owner: req.user._id });
  await cacheDel("cache:/api/hotels*");
  res.status(201).json(hotel);
});

exports.update = catchAsync(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw new AppError("Not found", 404);
  if (req.user.role !== "admin" && String(hotel.owner) !== String(req.user._id))
    throw new AppError("Forbidden", 403);
  Object.assign(hotel, req.body);
  await hotel.save();
  await cacheDel("cache:/api/hotels*");
  res.json(hotel);
});

exports.remove = catchAsync(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw new AppError("Not found", 404);
  if (req.user.role !== "admin" && String(hotel.owner) !== String(req.user._id))
    throw new AppError("Forbidden", 403);
  await hotel.deleteOne();
  await cacheDel("cache:/api/hotels*");
  res.status(204).end();
});

exports.nearby = catchAsync(async (req, res) => {
  const { lng, lat, radius = 10 } = req.query;
  const hotels = await Hotel.find({
    location: { $near: { $geometry: { type: "Point", coordinates: [+lng, +lat] }, $maxDistance: radius * 1000 } },
  });
  res.json(hotels);
});
