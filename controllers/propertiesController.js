const factoryController = require("../utils/factoryController");
const PropertyModel = require("../models/propertyModel");
const UserModel = require("../models/userModel");
const AppError = require("../utils/AppError");

const ApiFeatures = require("../utils/ApiFeatures");

const reqBody = (req) => {
  return {
    title: req.body.title,
    description: req.body.description,
    propertyType: req.body.propertyType,
    ListingType: req.body.ListingType,
    price: req.body.price,
    paymentDuration: req.body.paymentDuration,
    city: req.body.city,
    state: req.body.state,
    address: req.body.address,
    location: req.body.location,
    bedrooms: req.body.bedrooms,
    bathrooms: req.body.bathrooms,
    yearBuilt: req.body.yearBuilt,
    imageCover: req.body.imageCover,
    images: req.body.images,
    videos: req.body.videos,
    agent: req.body.agent || req.agent._id,
    status: req.body.status,
    isVerified: req.body.isVerified,
    amenities: req.body.amenities,
    squareFoot: req.body.squareFoot,
  };
};

// exports.getAllProperties = factoryController.getAllResource(PropertyModel);
exports.getAllProperties = async (req, res, next) => {
  let filter = {};

  if (req.params.agentId) filter = { agent: req.params.agentId };

  const features = new ApiFeatures(req.query, PropertyModel.find(filter))
    .filter()
    .textSearch()
    .geoSearch()
    .sort()
    .select()
    .paginate();

  const document = await features.Model;

  res.status(200).json({
    status: "success",
    length: document.length,
    document,
  });
};

exports.getSingleProperty = factoryController.getSingleResource(PropertyModel);

exports.parseStringFields = (req, res, next) => {
  if (!req.body.location || !req.body.amenities) return next();

  req.body.location = JSON.parse(req.body.location);
  req.body.amenities = JSON.parse(req.body.amenities);
  console.log(req.body.amenities);

  next();
};

exports.createProperties = factoryController.createResource(
  PropertyModel,
  reqBody,
);

exports.updateProperty = factoryController.updateResource(
  PropertyModel,
  reqBody,
);

exports.deleteProperty = factoryController.deleteResource(PropertyModel);

exports.requireOwner = async (req, res, next) => {
  const property = await PropertyModel.findById(req.params.id);

  if (!property)
    return next(new AppError("There is no property with this id", 404));

  if (
    property.agent._id.toString() !== req.agent.id.toString() &&
    req.user.role !== "admin"
  )
    return next(
      new AppError("You do not have permission to perform this action", 403),
    );

  req.property = property;

  next();
};
