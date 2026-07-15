const Review = require("../models/Review");
const Hotel = require("../models/Hotel");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

async function recomputeHotel(hotelId) {
  const agg = await Review.aggregate([
    { $match: { hotel: hotelId } },
    { $group: { _id: "$hotel", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = agg[0] || {};
  await Hotel.findByIdAndUpdate(hotelId, { avgRating: avg, reviewsCount: count });
}

exports.listForHotel = catchAsync(async (req, res) => {
  const page = +req.query.page || 1, limit = +req.query.limit || 10;
  const [data, total] = await Promise.all([
    Review.find({ hotel: req.params.hotelId }).populate("user", "name avatar").sort("-createdAt").skip((page - 1) * limit).limit(limit),
    Review.countDocuments({ hotel: req.params.hotelId }),
  ]);
  res.json({ page, limit, total, data });
});

exports.create = catchAsync(async (req, res) => {
  const mongoose = require("mongoose");
  const hotelId = new mongoose.Types.ObjectId(req.params.hotelId);
  const review = await Review.create({ hotel: hotelId, user: req.user._id, rating: req.body.rating, comment: req.body.comment });
  await recomputeHotel(hotelId);
  res.status(201).json(review);
});

exports.remove = catchAsync(async (req, res) => {
  const rev = await Review.findById(req.params.id);
  if (!rev) throw new AppError("Not found", 404);
  if (req.user.role !== "admin" && String(rev.user) !== String(req.user._id))
    throw new AppError("Forbidden", 403);
  await rev.deleteOne();
  await recomputeHotel(rev.hotel);
  res.status(204).end();
});
