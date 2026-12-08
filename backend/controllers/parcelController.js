const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");

const STATUS_FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: "Origin hub is required.",
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub does not exist or is not operational.",
      });
    }

    // Calculate charge on the backend; ignore any client-supplied charge
    const numericWeight = Number(weightKg);
    let charge = 50 + 20 * numericWeight;
    if (serviceType === "express") {
      charge = charge * 1.5;
    }
    charge = Math.round(charge);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: "booked",
    });

    const customer = await Customer.findById(req.user.id).select("email").lean();

    // Emit asynchronously so POST /parcels responds 201 immediately
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : "",
    });

    return res.status(201).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
}

async function getAllParcels(req, res, next) {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Only the parcel owner can cancel this parcel.",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only parcels with status 'booked' can be cancelled.",
      });
    }

    parcel.status = "cancelled";
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status } = req.body;
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const nextIndex = STATUS_FLOW.indexOf(status);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      const expected =
        currentIndex !== -1 && currentIndex < STATUS_FLOW.length - 1
          ? STATUS_FLOW[currentIndex + 1]
          : "none";
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'. Expected next status: '${expected}'.`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
