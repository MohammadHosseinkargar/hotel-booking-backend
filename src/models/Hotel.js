const mongoose = require("mongoose");
const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true, index: "text" },
  description: { type: String, index: "text" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  city: { type: String, required: true, index: true },
  country: { type: String, required: true, index: true },
  address: String,
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: [0, 0] },
  },
  starRating: { type: Number, min: 1, max: 5, default: 3 },
  amenities: [String],
  images: [String],
  pricePerNight: { type: Number, required: true, index: true },
  avgRating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
hotelSchema.index({ location: "2dsphere" });
module.exports = mongoose.model("Hotel", hotelSchema);
