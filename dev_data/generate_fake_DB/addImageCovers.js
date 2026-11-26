const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

const PropertyModel = require("../../models/propertyModel");

dotenv.config({ path: `${__dirname}/../../config.env` });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const addImageCovers = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);

    // const covers = [];

    // for (let i = 0; i < 53; i++) {
    //   const imgs = path.join(__dirname, `images/${i + 1}.jpg`);

    //   console.log(imgs);
    //   const result = await cloudinary.uploader.upload(imgs, {
    //     folder: "real-estate/properties/images",
    //   });

    //   covers.push(result.secure_url);
    // }

    const result = await cloudinary.search
      .expression("folder:real-estate/properties/images")
      .max_results(100)
      .execute();

    const userImgs = await cloudinary.search.expression("folder:real-estate/users/images");

    

    const covers = result.resources.map((resource) => resource.secure_url);

    if (!covers.length) throw new Error("No images were found");

    const properties = await PropertyModel.find();

    await PropertyModel.bulkWrite(
      properties.map((item, index) => ({
        updateOne: {
          filter: { _id: item._id },
          update: { $set: { imageCover: covers[index % covers.length] } },
        },
      })),
    );

    console.log(`Updated ${properties.length} properties!`);

    process.exit();
  } catch (err) {
    console.error("Script failed:", err);
    process.exit(1);
  }
};

addImageCovers();
