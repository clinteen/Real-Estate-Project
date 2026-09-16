const PropertyModel = require("../models/propertyModel");
const AgentModel = require("../models/agentModel");
const UserModel = require("../models/userModel");
const AppError = require("../utils/AppError");

exports.homePage = async (req, res, next) => {
  const properties = await PropertyModel.find({ featured: true });

  res.status(200).render("homePage", {
    title: "Home Page",
    properties,
  });
};

exports.propertyDetailPage = async (req, res, next) => {
  const property = await PropertyModel.findOne({
    slug: req.params.propertySlug,
  }).populate("agent");

  if (!property)
    return next(new AppError("There is no property with this title", 400));

  const properties = await PropertyModel.find({
    $or: [
      { state: property.state },
      { bedrooms: property.bedrooms },
      { agent: property.agent._id },
    ],
  });

  res.status(200).render("propertyDetailPage", {
    title: `${property.title}`,
    property,
    relatedProperties: properties,
  });
};

exports.agentsPage = async (req, res) => {
  const agent = await AgentModel.findOne({
    agencyName: req.params.agencyName,
  }).populate("user");

  const agentProperties = await PropertyModel.find({ agent: agent.user });

  res.status(200).render("agentsPage", {
    title: "Agents Page",
    agent,
    agentProperties,
  });
};

exports.profilePage = (req, res) => {
  res.status(200).render("userAccount", {
    title: "Your Profile",
  });
};

exports.signUpPage = (req, res) => {
  res.status(200).render("sign-up", {
    title: "Sign Up Page",
  });
};

exports.loginPage = (req, res) => {
  res.status(200).render("login", {
    title: "Login Page",
  });
};

exports.savedPropertiesPage = async (req, res) => {
  const user = await UserModel.findById(req.user._id);
  const savedProperties = user.favourites;

  res.status(200).render("myProperties", {
    title: "My Favourites",
  });
};

exports.allListings = async (req, res) => {
  const agent = await AgentModel.findOne({ user: req.user._id }).populate(
    "properties",
  );

  if (!agent)
    return next(new AppError("Unauthorized! You are not an agent", 403));

  const properties = agent.properties;

  res.status(200).render("agents/viewListings", {
    title: "My Listings",
    properties,
  });
};

exports.createListing = (req, res) => {
  res.status(200).render("agents/createListings", {
    title: "Create New Listing",
  });
};
