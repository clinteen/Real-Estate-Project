const factoryController = require("../utils/factoryController");
const PropertyModel = require("../models/propertyModel");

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
    coordinates: req.body.coordinates,
    bedrooms: req.body.bedrooms,
    bathrooms: req.body.bathrooms,
    yearBuilt: req.body.yearBuilt,
    imageCover: req.body.imageCover,
    images: req.body.images,
    videoUrl: req.body.videoUrl,
    agent: req.body.agent,
    status: req.body.status,
    isVerified: req.body.isVerified,
  };
};

// exports.getAllProperties = factoryController.getAllResource(PropertyModel);
exports.getAllProperties = async (req, res, next) => {
  const features = new ApiFeatures(req.query, PropertyModel.find())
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

exports.createProperties = factoryController.createResource(
  PropertyModel,
  reqBody,
);

exports.updateProperty = factoryController.updateResource(
  PropertyModel,
  reqBody,
);

exports.deleteProperty = factoryController.deleteResource(PropertyModel);
