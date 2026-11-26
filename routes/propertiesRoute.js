const express = require("express");

const propertiesController = require("../controllers/propertiesController");
const authController = require("../controllers/authController");
const uploadMedia = require("../middleware/updateMedia");
const cloudinary = require("../middleware/cloudinary");
const {
  createPropertySchema,
  updatePropertySchema,
} = require("../validators/propertiesValidators");
const validate = require("../middleware/validate");

const router = express.Router({ mergeParams: true });

router.route("/").get(propertiesController.getAllProperties).post(
  authController.protectResources,
  authController.isAgent,
  uploadMedia.uploadImagesAndVideos,
  // uploadMedia.saveImagesAndVideos,
  cloudinary.cloudinaryProcessPropertiesImgs,
  validate(createPropertySchema),
  propertiesController.parseStringFields,
  propertiesController.createProperties,
);

router
  .route("/:id")
  .get(propertiesController.getSingleProperty)
  .patch(
    authController.protectResources,
    authController.protectAgentResource,
    propertiesController.requireOwner,
    uploadMedia.uploadImagesAndVideos,
    // uploadMedia.saveImagesAndVideos,
    cloudinary.cloudinaryProcessPropertiesImgs,
    validate(updatePropertySchema),
    propertiesController.parseStringFields,
    propertiesController.updateProperty,
  )
  .delete(propertiesController.deleteProperty);

module.exports = router;
