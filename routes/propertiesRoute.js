const express = require("express");

const propertiesController = require("../controllers/propertiesController");
const authController = require("../controllers/authController");

const router = express.Router();

router.use(authController.protectResources);

router
  .route("/")
  .get(propertiesController.getAllProperties)
  .post(propertiesController.createProperties);

router
  .route("/:id")
  .patch(propertiesController.updateProperty)
  .delete(propertiesController.deleteProperty);

module.exports = router;
