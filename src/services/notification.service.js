const Notification = require("../models/Notification");

exports.notify = async (app, userId, payload) => {
  const notif = await Notification.create({ user: userId, ...payload });
  const io = app.get("io");
  if (io) io.to(`user:${userId}`).emit("notification", notif);
  return notif;
};
