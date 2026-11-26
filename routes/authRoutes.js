const express = require("express");
const authController = require("../controllers/authController");
const validate = require("../middleware/validate");
const { signupSchema, loginSchema } = require("../validators/userValidators");

const router = express.Router();

router.post("/sign-up", validate(signupSchema), authController.register);

router.post("/login", validate(loginSchema), authController.login);

router.post("/logout", authController.logout);

router.get("/verify-email/:token", authController.verifyEmail);

module.exports = router;
