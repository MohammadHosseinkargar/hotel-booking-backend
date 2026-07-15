const catchAsync = require("../utils/catchAsync");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

exports.uploadImages = catchAsync(async (req, res) => {
  const results = [];
  for (const file of req.files || []) {
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY !== "key") {
      const r = await cloudinary.uploader.upload(file.path, { folder: "hotels" });
      fs.unlink(file.path, () => {});
      results.push({ url: r.secure_url, publicId: r.public_id });
    } else {
      results.push({ url: `/uploads/${file.filename}` });
    }
  }
  res.json({ files: results });
});
