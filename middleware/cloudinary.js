const cloudinary = require("cloudinary").v2;
const sharp = require("sharp");

const catchAsyncError = require("../utils/catchAsyncError");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.uploadBuffer = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder }, (err, result) => {
        err ? reject(err) : resolve(result);
      })
      .end(buffer);
  });
};

exports.cloudinaryProcessPropertiesImgs = catchAsyncError(
  async (req, res, next) => {
    if (!req.files?.images) return next();

    req.body.images = await Promise.all(
      req.files.images.map(async (file) => {
        const buffer = await sharp(file.buffer)
          .resize(2000, 1333)
          .toFormat("jpeg")
          .jpeg({ quality: 90 })
          .toBuffer();

        const result = await exports.uploadBuffer(
          buffer,
          "real-estate/properties/images",
        );

        return result.secure_url;
      }),
    );

    next();
  },
);

exports.cloudinaryProcessUserImgs = catchAsyncError(async (req, res, next) => {
  if (!req.file) return next();

  const buffer = await sharp(req.file.buffer)
    .resize(500, 500)
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toBuffer();

  const result = await exports.uploadBuffer(buffer, "real-estate/users/images");

  req.body.photo = result.secure_url;

  next();
});
