const express = require("express");

exports.getAllResource = (Model) => {
  return async (req, res, next) => {
    const documents = await Model.find();

    res.status(200).json({
      status: "success",
      length: documents.length,
      data: documents,
    });
  };
};

exports.createResource = (Model) => {
  return async (req, res, next) => {
    const document = await Model.create(req.body);

    res.status(201).json({
      status: "success",
      data: document,
    });
  };
};

exports.updateResource = (Model) => {
  return async (req, res, next) => {
    const id = req.params.id;
    const document = await Model.findByIdAndUpdate(id, req.body, {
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
