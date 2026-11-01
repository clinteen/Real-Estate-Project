const UserModel = require("../models/userModel");
const factoryController = require("../utils/factoryController");

const reqBody = (req) => {
  return {
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
    password: req.body.password,
    confirmPassword: req.body.confirmPassword,
    photo: req.body.photo,
  };
};

exports.createUser = factoryController.createResource(UserModel, reqBody);

exports.getAllUsers = factoryController.getAllResource(UserModel);

exports.getSingleUser = factoryController.getSingleResource(UserModel);

exports.updateUser = factoryController.updateResource(UserModel, reqBody);

exports.deleteUser = factoryController.deleteResource(UserModel);

exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;

  next();
};

exports.updateMe = async (req, res, next) => {
  console.log("UpdateMe function reached");

  if (req.body.password || req.body.confirmPassword)
    return next(new AppError("This route is not used to update password", 400));

  const user = await UserModel.findByIdAndUpdate(req.user.id, req.body, {
    returnDocument: "after",
    runValidators: false,
  });

  if (!user) return next(new AppError("This user does not exist", 401));

  res.status(200).json({
    status: "success",
    user,
  });
};

exports.likeProperty = async (req, res, next) => {
  console.log(req.user._id);
  const user = await UserModel.findOneAndUpdate(
    req.user._id,
    { $addToSet: { favourites: req.body.property } },
    { returnDocument: "after" },
  );

  if (!user) return next(new AppError("This user does not exist", 404));

  res.status(200).json({
    status: "success",
    data: {
      favourites: user.favourites,
    },
  });
};

exports.unlikeProperty = async (req, res, next) => {
  const user = await UserModel.findOneAndUpdate(
    req.user._id,
    { $pull: { favourites: req.body.property } },
    { returnDocument: "after" },
  );

  if (!user) return next(new AppError("This user does not exist", 404));

  res.status(200).json({
    status: "success",
    data: {
      favourites: user.favourites,
    },
  });
};
