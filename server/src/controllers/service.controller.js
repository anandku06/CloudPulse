const mongoose = require("mongoose");

const Service = require("../models/Service");
const Incident = require("../models/Incident");
const AppError = require("../utils/AppError");

const valid = (id) => mongoose.Types.ObjectId.isValid(id);

exports.list = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status) filter.status = req.query.status;

    if (req.query.search)
      filter.name = { $regex: req.query.search, $options: "i" };

    const data = await Service.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await Service.create({ ...req.body, createdBy: req.user._id });

    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    if (!valid(req.params.id)) throw new AppError("Invalid service id", 400);

    const data = await Service.findById(req.params.id).populate(
      "createdBy",
      "name",
    );
    if (!data) throw new AppError("Service not found", 404);

    const incidents = await Incident.find({ service: data._id }).sort({
      createdAt: -1,
    });

    res.json({ success: true, data: { service: data, incidents } });
  } catch (e) {
    next(e);
  }
};

async function owned(id, user) {
  if (!valid(id)) throw new AppError("Invalid service id", 400);

  const service = await Service.findById(id);
  if (!service) throw new AppError("Service not found", 404);

  if (!service.createdBy.equals(user._id))
    throw new AppError("Not authorized for this service", 403);

  return service;
}

exports.update = async (req, res, next) => {
  try {
    const service = await owned(req.params.id, req.user);

    Object.assign(service, req.body);

    await service.save();

    res.json({ success: true, data: service });
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const service = await owned(req.params.id, req.user);

    const active = await Incident.exists({
      service: service._id,
      status: { $ne: "Resolved" },
    });
    if (active)
      throw new AppError(
        "Resolve linked incidents before deleting this service",
        409,
      );

    await Incident.deleteMany({ service: service._id });

    await service.deleteOne();

    res.json({ success: true, data: { id: req.params.id } });
  } catch (e) {
    next(e);
  }
};
