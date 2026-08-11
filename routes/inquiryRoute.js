const express = require("express");

const inquiryController = require("../controllers/inquiryController");
const authController = require("../controllers/authController");

const router = express.Router();

router.use(authController.protectResources);

router
  .route("/")
  .get(inquiryController.getAllInquiries)
  .post(inquiryController.createNewInquiry);

router
  .route("/:id")
  .get(inquiryController.getSingleInquiry)
  .patch(inquiryController.updateInquiry)
  .delete(inquiryController.deleteInquiry);

module.exports = router;
