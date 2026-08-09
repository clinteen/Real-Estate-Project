const factoryController = require("../utils/factoryController");
const PropertyModel = require("../models/propertyModel");

exports.getAllProperties = factoryController.getAllResource(PropertyModel);

exports.createProperties = factoryController.createResource(PropertyModel);

exports.updateProperty = factoryController.updateResource(PropertyModel);

exports.deleteProperty = factoryController.deleteResource(PropertyModel);
