const AgentModel = require("../models/agentModel");
const UserModel = require("../models/userModel");
const factoryController = require("../utils/factoryController");
const catchAsyncError = require("../utils/catchAsyncError");
const AppError = require("../utils/AppError");

const reqBody = (req) => {
  const { user, agencyName, licenseNo, phoneNo, bio, rating, properties } =
    req.body;
  return {
    user,
    agencyName,
    licenseNo,
    phoneNo,
    bio,
    rating,
    properties,
  };
};

exports.becomeAnAgent = catchAsyncError(async (req, res, next) => {
  // 1.) Check if the user is already an agent
  const userId = req.user._id;

  const existingAgent = await AgentModel.find({ user: userId });
  if (!existingAgent) return new AppError("You are already an Agent", 400);

  // 2.) Create and link the user to an agent model
  const { agencyName, licenseNo, phoneNo, bio, rating } = req.body;

  const newAgent = await AgentModel.create({
    user: userId,
    agencyName,
    licenseNo,
    phoneNo,
    bio,
    rating,
  });
  // 3.) Update the user role
  const user = await UserModel.findByIdAndUpdate(
    userId,
    { role: "agent" },
    { returnDocument: "after" },
  );

  res.status(201).json({
    status: "success",
    message: "Agent application submitted. Awaiting verification",
    newAgent,
    user,
  });
});

exports.getAllAgents = factoryController.getAllResource(AgentModel);

exports.getAgent = factoryController.getSingleResource(AgentModel);

exports.createAgents = factoryController.createResource(AgentModel, reqBody);

exports.updateAgent = factoryController.updateResource(AgentModel, reqBody);

exports.deleteAgent = factoryController.deleteResource(AgentModel);
