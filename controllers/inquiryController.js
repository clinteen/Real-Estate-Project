const factoryController = require("../utils/factoryController");

const InquiryModel = require("../models/inquiryModel");

const reqBody = (req) => {
  return {
    user: req.user._id || req.body.user,
    agent: req.body.agent,
    property: req.body.property,
    phoneNo: req.body.phoneNo,
    email: req.body.email,
    visitDate: req.body.visitDate,
    message: req.body.message,
    status: req.body.status,
  };
};

const updateBody = (req) => {
  const body = { ...reqBody(req) };
  body.user = req.body.user;

  return body;
};

exports.getAllInquiries = factoryController.getAllResource(InquiryModel);

exports.getSingleInquiry = factoryController.getSingleResource(InquiryModel);

exports.createNewInquiry = factoryController.createResource(
  InquiryModel,
  reqBody,
);

exports.updateInquiry = factoryController.updateResource(
  InquiryModel,
  updateBody,
);

exports.deleteInquiry = factoryController.deleteResource(InquiryModel);
