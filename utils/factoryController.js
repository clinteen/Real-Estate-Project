const express = require("express");

exports.getAllResource = (Model) => {
  return async (req, res, next) => {
    const documents = await Model.find();

    if (!documents)
      return next(new Error("There are no documents at the moment"));

    res.status(200).json({
      status: "success",
      length: documents.length,
      data: documents,
    });
  };
};

exports.createResource = (Model, reqBody) => {
  return async (req, res, next) => {
    const document = await Model.create(reqBody(req));

    res.status(201).json({
      status: "success",
      data: document,
    });
  };
};

exports.getSingleResource = (Model) => {
  return async (req, res, next) => {
    const id = req.params.id;
    const document = await Model.findById(id);

    if (!document) return next(new Error("There is no resource with this id"));

    res.status(200).json({
      status: "success",
      data: document,
    });
  };
};

exports.updateResource = (Model, reqBody) => {
  return async (req, res, next) => {
    console.log("Update route hit");

    const id = req.params.id;
    const document = await Model.findByIdAndUpdate(id, reqBody(req), {
      runValidators: true,
      returnDocument: "after",
    });

    res.status(200).json({
      status: "success",
      data: document,
    });
  };
};

exports.deleteResource = (Model) => {
  return async (req, res, next) => {
    const id = req.params.id;
    await Model.findByIdAndDelete(id);

    res.status(204).json({
      status: "success",
    });
  };
};
