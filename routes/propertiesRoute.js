const express = require("express");

const propertiesController = require("../controllers/propertiesController");
const authController = require("../controllers/authController");
const uploadMedia = require("../middleware/updateMedia");

const router = express.Router({ mergeParams: true });

// router.use(authController.protectResources, authController.isAgent);

router
  .route("/")
  .get(propertiesController.getAllProperties)
  .post(
    authController.protectResources,
    authController.isAgent,
    uploadMedia.uploadImagesAndVideos,
    uploadMedia.saveImagesAndVideos,
    propertiesController.parseStringFields,
    propertiesController.createProperties,
  );

router
  .route("/:id")
  .get(propertiesController.getSingleProperty)
  .patch(
    authController.protectResources,
    authController.isAgent,
    uploadMedia.uploadImagesAndVideos,
    uploadMedia.saveImagesAndVideos,
    propertiesController.parseStringFields,
    propertiesController.updateProperty,
  )
  .delete(propertiesController.deleteProperty);

module.exports = router;
