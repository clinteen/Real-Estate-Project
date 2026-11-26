const cloudinary = require("cloudinary").v2;

const PropertyModel = require("../models/propertyModel");
const AgentModel = require("../models/agentModel");
const UserModel = require("../models/userModel");
const InquiryModel = require("../models/inquiryModel");
const AppError = require("../utils/AppError");
const AppFeatures = require("../utils/ApiFeatures");

exports.homePage = async (req, res, next) => {
  // const properties = await PropertyModel.find({ featured: true });

  const features = new AppFeatures(
    undefined,
    PropertyModel.find({ featured: true }),
  ).paginate(9);

  const properties = await features.Model.populate("agent");
  const favourites = req.user?.favourites;

  res.status(200).render("web_page/homePage", {
    title: "Home Page",
    properties,
    favourites,
  });
};

exports.propertyDetailPage = async (req, res, next) => {
  const property = await PropertyModel.findOne({
    slug: req.params.propertySlug,
  });

  const propertiesPath = await cloudinary.search
    .expression(`folder:interior`)
    .max_results(100)
    .execute();

  const propertyImgs = propertiesPath.resources.map((res) => res.secure_url);

  if (!property)
    return next(
      new AppError("There is no property found with this title", 404),
    );

  const features = new AppFeatures(
    undefined,
    PropertyModel.find({
      $or: [
        { state: property.state },
        { bedrooms: property.bedrooms },
        { agent: property.agent._id },
      ],
    }),
  ).paginate(6);

  // const properties = await PropertyModel.find({
  //   $or: [
  //     { state: property.state },
  //     { bedrooms: property.bedrooms },
  //     { agent: property.agent._id },
  //   ],
  // });

  const properties = await features.Model.populate("agent");
  // console.log(property);
  const favourites = req.user?.favourites;

  res.status(200).render("web_page/propertyDetailPage", {
    title: `${property.title}`,
    property,
    relatedProperties: properties,
    favourites,
    propertyImgs,
  });
};

exports.inquiries_Users = async (req, res) => {
  const inquiries = await InquiryModel.find({ user: req.user._id })
    .populate({
      path: "agent",
      populate: { path: "user" },
    })
    .populate("property");

  res.status(200).render("users/userInquiries", {
    title: "Inquiries",
    inquiries,
  });
};

exports.recommendedForUsers = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 12;
  const skip = (page - 1) * limit;

  const properties = await PropertyModel.find({ featured: true })
    .limit(limit)
    .skip(skip);

  const totalDocuments = await PropertyModel.find({ featured: true });
  const favourites = req.user?.favourites;

  res.status(200).render("users/recommendedPage", {
    title: "Recommended For You",
    properties,
    favourites,
    currentPage: page,
    totalPages: Math.ceil(totalDocuments.length / limit),
  });
};

exports.agentsPage = async (req, res) => {
  const agent = await AgentModel.findOne({
    agencyName: req.params.agencyName,
  }).populate("user");

  const agentProperties = await PropertyModel.find({ agent: agent._id });

  res.status(200).render("web_page/agentsPage", {
    title: "Agents Page",
    agent,
    agentProperties,
  });
};

exports.userDashboard = async (req, res) => {
  const features = new AppFeatures(
    undefined,
    PropertyModel.find({ featured: true }),
  ).paginate(3);

  const properties = await features.Model;
  const inquiries = await InquiryModel.find({ user: req.user._id })
    .populate("user")
    .populate("property")
    .populate({
      path: "agent",
      populate: "user",
    });

  res.status(200).render("users/userDashboard", {
    title: "Your Profile",
    properties,
    inquiries,
  });
};

exports.accountSettings = (req, res) => {
  res.status(200).render("users/accountSettings", {
    title: "Settings",
  });
};

exports.signUpPage = (req, res) => {
  res.status(200).render("auth/sign-up", {
    title: "Sign Up Page",
  });
};

exports.loginPage = (req, res) => {
  res.status(200).render("auth/login", {
    title: "Login Page",
  });
};

exports.savedPropertiesPage = async (req, res) => {
  const user = await UserModel.findById(req.user._id).populate({
    path: "favourites",
    populate: "agent",
  });

  const favourites = req.user?.favourites;

  res.status(200).render("users/myProperties", {
    title: "My Favourites",
    savedProperties: user.favourites,
    favourites,
  });
};

exports.allListings = async (req, res) => {
  const agent = await AgentModel.findOne({ user: req.user._id });

  if (!agent)
    return next(new AppError("Unauthorized! You are not an agent", 403));

  const properties = agent.properties;
  console.log(properties);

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

exports.editListing = async (req, res, next) => {
  const property = await PropertyModel.findById(req.params.propertyId);

  if (!property)
    return next(new AppError("This property does not exist!", 400));

  res.status(200).render("agents/createListings", {
    title: "Edit Listing",
    property,
  });
};

exports.agentDashboard = async (req, res) => {
  const agent = await AgentModel.findOne({ user: req.user._id });

  const inquiries = await InquiryModel.find({ agent: agent._id })
    .populate("user")
    .populate("property");

  res.status(200).render("agents/agentDashboard", {
    title: "Agent Dashboard",
    agent,
    inquiries,
  });
};

exports.inquiries_agents = async (req, res) => {
  const inquiries = await InquiryModel.find({ agent: req.agent._id })
    .populate("user")
    .populate("agent")
    .populate("property");

  res.status(200).render("agents/agentScheduledTours", {
    title: "Agent Scheduled Tours",
    inquiries,
  });
};

exports.browseProperties = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 12;
  const skip = (page - 1) * limit;

  const rawQuery = req.originalUrl.split("?")[1] || "";
  const next = new URLSearchParams(rawQuery);
  const prev = new URLSearchParams(rawQuery);

  next.set("page", page + 1);
  prev.set("page", page - 1);

  const countFeatures = new AppFeatures(
    req.query,
    PropertyModel.find(),
  ).filter();

  const total = await PropertyModel.countDocuments(
    countFeatures.queryString.getFilter(),
  );

  const features = new AppFeatures(req.query, PropertyModel.find())
    .filter()
    .textSearch()
    .geoSearch()
    .sort()
    .select();

  const properties = await features.Model.populate("agent")
    .limit(limit)
    .skip(skip);

  const favourites = req.user?.favourites;

  res.status(200).render("web_page/browseProperties", {
    title: "Browse Properties",
    favourites,
    properties,
    queries: req.query,
    next: "?" + next.toString(),
    prev: "?" + prev.toString(),
    currentPage: page,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

exports.browseAgents = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 15;
  const skip = (page - 1) * limit;

  const totalDocs = await AgentModel.find();

  const agents = await AgentModel.find()
    .populate("user")
    .limit(limit)
    .skip(skip);

  res.status(200).render("web_page/browseAgents", {
    title: "Browse Agents",
    agents,
    currentPage: page,
    totalPages: Math.ceil(totalDocs.length / limit),
  });
};

exports.becomeAnAgent = async (req, res) => {
  res.status(200).render("web_page/becomeAnAgent", {
    title: "Become an Agent",
  });
};

exports.aboutPage = (req, res) => {
  res.status(200).render("web_page/aboutPage", {
    title: "About",
  });
};

exports.servicesPage = (req, res) => {
  res.status(200).render("web_page/servicesPage", {
    title: "Our Services",
  });
};

exports.verifyEmail = (req, res) => {
  res.status(200).render("auth/verify-email", {
    title: "Verify Email",
    email: req.params.email,
  });
};
