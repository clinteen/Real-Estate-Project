const factoryController = require("../utils/factoryController");

const InquiryModel = require("../models/inquiryModel");

const reqBody = (req) => {
  return {
    user: req.body.user,
    phoneNo: req.body.phoneNo,
    email: req.body.email,
    visitDate: req.body.visitDate,
    message: req.body.message,
  };
};

exports.getAllInquiries = factoryController.getAllResource(InquiryModel);

exports.getSingleInquiry = factoryController.getSingleResource(InquiryModel);

exports.createNewInquiry = factoryController.createResource(
  InquiryModel,
  reqBody,
);

exports.updateInquiry = factoryController.updateResource(InquiryModel, reqBody);

exports.deleteInquiry = factoryController.deleteResource(InquiryModel);
