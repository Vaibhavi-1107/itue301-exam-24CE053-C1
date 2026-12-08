const Hub = require("../models/Hub");
const cache = require("../config/cache");

const HUBS_CACHE_KEY = "hubs:all";

async function getHubs(req, res, next) {
  try {
    const cached = cache.get(HUBS_CACHE_KEY);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        data: cached,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      data: hubs,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateHub(req, res, next) {
  try {
    const updates = {};
    if (typeof req.body.isOperational === "boolean") {
      updates.isOperational = req.body.isOperational;
    }
    if (req.body.name !== undefined) {
      updates.name = req.body.name;
    }
    if (req.body.city !== undefined) {
      updates.city = req.body.city;
    }
    if (req.body.pincode !== undefined) {
      updates.pincode = req.body.pincode;
    }

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHubs, updateHub };
