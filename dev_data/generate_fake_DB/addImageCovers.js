const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

const PropertyModel = require("../../models/propertyModel");
const UserModel = require("../../models/userModel");
const { updateOne } = require("../../models/agentModel");

dotenv.config({ path: `${__dirname}/../../config.env` });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const addImageCovers = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);

    // const result = await cloudinary.search
    //   .expression("folder:real-estate/properties/images")
    //   .max_results(100)
    //   .execute();

    const userImgs = await cloudinary.search
      .expression("folder:real-estate/users/images")
      .max_results(100)
      .execute();

    // const covers = result.resources.map((resource) => resource.secure_url);

    const userImg_photo = userImgs.resources.map(
      (resource) => resource.secure_url,
    );

    // if (!covers.length) throw new Error("No images were found");

    if (!userImg_photo.length) throw new Error("No Images were found");

    // const properties = await PropertyModel.find();

    const users = await UserModel.find();

    await UserModel.bulkWrite(
      users.map((item, index) => ({
        updateOne: {
          filter: { _id: item.id },
          update: {
            $set: { photo: userImg_photo[index % userImg_photo.length] },
          },
        },
      })),
    );

    // await PropertyModel.bulkWrite(
    //   properties.map((item, index) => ({
    //     updateOne: {
    //       filter: { _id: item._id },
    //       update: { $set: { imageCover: covers[index % covers.length] } },
    //     },
    //   })),
    // );

    // console.log(`Updated ${properties.length} properties!`);
    console.log(`Updated ${users.length} properties!`);

    process.exit();
  } catch (err) {
    console.error("Script failed:", err);
    process.exit(1);
  }
};

addImageCovers();
