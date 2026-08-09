const UserModel = require("../models/userModel");
const factoryController = require("../utils/factoryController");

exports.createUser = factoryController.createResource(UserModel);

exports.getAllUsers = factoryController.getAllResource(UserModel);

exports.updateUser = factoryController.updateResource(UserModel);

exports.deleteUser = factoryController.deleteResource(UserModel);
