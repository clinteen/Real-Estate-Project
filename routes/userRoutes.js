const express = require("express");

const userController = require("../controllers/userController");
const authController = require("../controllers/authController");
const uploadUserPhoto = require("../middleware/updateUserPhoto");
const cloudinary = require("../middleware/cloudinary");
const validate = require("../middleware/validate");
const {
  createPropertySchema,
  updatePropertySchema,
} = require("../validators/propertiesValidators");

const router = express.Router();

router.route("/update-refreshToken").post(authController.updateRefreshToken);

router.post("/forgot-password", authController.sendPasswordLink);

router.post("/reset-password/:resetToken", authController.resetPassword);

router.patch(
  "/updateMe",
  authController.protectResources,
  uploadUserPhoto.uploadUserImage,
  // uploadUserPhoto.resizeUserImage,
  cloudinary.cloudinaryProcessUserImgs,
  userController.updateMe,
);

router.get(
  "/me",
  authController.protectResources,
  userController.getMe,
  userController.getSingleUser,
);

router.patch(
  "/updateMy-password",
  authController.protectResources,
  authController.updateMyPassword,
);

router.patch(
  "/likeProperty",
  authController.protectResources,
  userController.likeProperty,
);
router.patch(
  "/unlikeProperty",
  authController.protectResources,
  userController.unlikeProperty,
);

router.use(
  authController.protectResources,
  authController.restrictTo("admin", "agent"),
);

router
  .route("/")
  .get(userController.getAllUsers)
  .post(userController.createUser);

router
  .route("/:id")
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
