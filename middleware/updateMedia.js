const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs/promises");
const AppError = require("../utils/AppError");

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (file.fieldname === "videos") {
    if (file.mimetype.startsWith("video/")) {
      return cb(null, true);
    } else {
      return cb(new AppError("The file must be a video", 400), false);
    }
  }

  if (file.fieldname === "images") {
    if (file.mimetype.startsWith("image/")) {
      return cb(null, true);
    } else {
      return cb(new AppError("The file must be an image", 400), false);
    }
  }

  return cb(
    new AppError(`Unexpected Field name: ${file.fieldname}`, 400),
    false,
  );
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploadImagesAndVideos = upload.fields([
  { name: "images", maxCount: 15 },
  { name: "videos", maxCount: 15 },
]);

exports.saveImagesAndVideos = async (req, res, next) => {
  if (!req.files) return next();

  // console.log(req.agent);

  if (req.files.images) {
    req.body.images = [];

    await Promise.all(
      req.files.images.map(async (file, i) => {
        const filename = `property-photo-${req.agent._id}-${Date.now()}-${i + 1}.jpeg`;

        await sharp(file.buffer)
          .resize(2000, 1333)
          .toFormat("jpeg")
          .jpeg({ quality: 90 })
          .toFile(`public/img/properties/${filename}`);

        req.body.images.push(filename);
      }),
    );
  }

  if (req.files.videos) {
    req.body.videos = [];

    await Promise.all(
      req.files.videos.map(async (file, i) => {
        const filename = `property-video-${req.agent._id}-${Date.now()}-${i + 1}${path.extname(file.originalname)}`;
        const filepath = `public/videos/properties/${filename}`;

        await fs.writeFile(filepath, file.buffer);

        req.body.videos.push(filename);
      }),
    );
  }

  next();
};
