const mongoose = require("mongoose");
const roomSchema = new mongoose.Schema({
  hotel: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: true, index: true },
  title: { type: String, required: true },
  type: { type: String, enum: ["single","double","suite","family","deluxe"], default: "double" },
  description: String,
  price: { type: Number, required: true },
  maxGuests: { type: Number, default: 2 },
  beds: { type: Number, default: 1 },
  images: [String],
  amenities: [String],
  roomNumbers: [{ number: String, unavailableDates: [Date] }],
}, { timestamps: true });
module.exports = mongoose.model("Room", roomSchema);
