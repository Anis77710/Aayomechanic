const Service = require("../models/Service");

// ─── Get all services (authenticated users) ───────────────────────────────────
exports.getServices = async (req, res, next) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ serviceName: 1 });
    res.json({ success: true, services });
  } catch (err) {
    next(err);
  }
};

// ─── Create service (admin only) ─────────────────────────────────────────────
exports.createService = async (req, res, next) => {
  try {
    const { serviceName, description, price } = req.body;

    if (!price || price <= 0) {
      return res.status(400).json({ success: false, message: "Price must be greater than 0" });
    }

    const existing = await Service.findOne({ serviceName: serviceName?.trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: "Service with this name already exists" });
    }

    const service = await Service.create({ serviceName, description, price });
    res.status(201).json({ success: true, service });
  } catch (err) {
    next(err);
  }
};

// ─── Update service price (admin only) ───────────────────────────────────────
exports.updateService = async (req, res, next) => {
  try {
    const { price, description } = req.body;

    if (price !== undefined && price <= 0) {
      return res.status(400).json({ success: false, message: "Price must be greater than 0" });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    if (price !== undefined) service.price = price;
    if (description !== undefined) service.description = description;
    await service.save();

    res.json({ success: true, service });
  } catch (err) {
    next(err);
  }
};

// ─── Delete (deactivate) service (admin only) ────────────────────────────────
exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: "Service not found" });
    service.isActive = false;
    await service.save();
    res.json({ success: true, message: "Service deactivated" });
  } catch (err) {
    next(err);
  }
};
