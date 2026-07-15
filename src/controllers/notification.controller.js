const Notification = require("../models/Notification");
const catchAsync = require("../utils/catchAsync");

exports.list = catchAsync(async (req, res) => {
  const notifs = await Notification.find({ user: req.user._id }).sort("-createdAt").limit(50);
  res.json(notifs);
});
exports.markRead = catchAsync(async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  res.status(204).end();
});
exports.markAllRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.status(204).end();
});
