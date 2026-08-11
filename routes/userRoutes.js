const express = require("express");

const userController = require("../controllers/userController");
const authController = require("../controllers/authController");

const router = express.Router();

router.route("/update-refreshToken").post(authController.updateRefreshToken);

router.patch(
  "/updateMe",
  authController.protectResources,
  userController.updateMe,
);

router.patch(
  "/updateMy-password",
  authController.protectResources,
  authController.updateMyPassword,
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
