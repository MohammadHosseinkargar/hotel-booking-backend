const mongoose = require("mongoose");
const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  hotel: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: true, index: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  roomNumber: String,
  checkIn: { type: Date, required: true, index: true },
  checkOut: { type: Date, required: true, index: true },
  guests: { type: Number, default: 1 },
  totalPrice: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  coupon: { type: mongoose.Schema.Types.ObjectId, ref: "Coupon" },
  status: { type: String, enum: ["pending","confirmed","cancelled","completed"], default: "pending" },
  paymentStatus: { type: String, enum: ["unpaid","paid","refunded"], default: "unpaid" },
  paymentIntentId: String,
}, { timestamps: true });
module.exports = mongoose.model("Reservation", reservationSchema);
