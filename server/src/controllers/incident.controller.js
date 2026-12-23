const mongoose = require("mongoose");

const Incident = require("../models/Incident");
const Service = require("../models/Service");
const AppError = require("../utils/AppError");

const valid = (id) => mongoose.Types.ObjectId.isValid(id);

async function syncService(serviceId) {
  const service = await Service.findById(serviceId);
  if (!service) return;

  const open = await Incident.find({
    service: serviceId,
    status: { $ne: "Resolved" },
  }).select("severity");

  if (!open.length) service.status = "Operational";
  else if (open.some((i) => i.severity === "Critical"))
    service.status = "Outage";
  else service.status = "Degraded";

  await service.save();
}

exports.list = async (req, res, next) => {
  try {
    const filter = {};

    ["status", "severity"].forEach((k) => {
      if (req.query[k]) filter[k] = req.query[k];
    });

    if (req.query.service) {
      if (!valid(req.query.service))
        throw new AppError("Invalid service id", 400);
      filter.service = req.query.service;
    }

    const data = await Incident.find(filter)
      .populate("service", "name status")
      .sort({ createdAt: -1 });

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { serviceId, ...body } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) throw new AppError("Service not found", 404);

    if (!service.createdBy.equals(req.user._id))
      throw new AppError("Not authorized for this service", 403);

    const data = await Incident.create({
      ...body,
      service: serviceId,
      createdBy: req.user._id,
    });

    await syncService(serviceId);

    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    if (!valid(req.params.id)) throw new AppError("Invalid incident id", 400);

    const data = await Incident.findById(req.params.id).populate(
      "service",
      "name status endpointUrl",
    );
    if (!data) throw new AppError("Incident not found", 404);

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
};

exports.addUpdate = async (req, res, next) => {
  try {
    if (!valid(req.params.id)) throw new AppError("Invalid incident id", 400);

    const incident = await Incident.findById(req.params.id);
    if (!incident) throw new AppError("Incident not found", 404);

    if (!incident.createdBy.equals(req.user._id))
      throw new AppError("Not authorized for this incident", 403);

    const status = req.body.status || incident.status;

    incident.updates.push({ message: req.body.message, status });
    incident.status = status;
    incident.resolvedAt = status === "Resolved" ? new Date() : null;

    await incident.save();

    await syncService(incident.service);

    res.json({ success: true, data: incident });
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (!valid(req.params.id)) throw new AppError("Invalid incident id", 400);

    const incident = await Incident.findById(req.params.id);
    if (!incident) throw new AppError("Incident not found", 404);

    if (!incident.createdBy.equals(req.user._id))
      throw new AppError("Not authorized for this incident", 403);

    const serviceId = incident.service;

    await incident.deleteOne();

    await syncService(serviceId);

    res.json({ success: true, data: { id: req.params.id } });
  } catch (e) {
    next(e);
  }
};
