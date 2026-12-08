function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must not be empty.",
    });
  }

  const numericWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === "" ||
    typeof weightKg === "boolean" ||
    !Number.isFinite(numericWeight)
  ) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a valid number.",
    });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  return next();
}

module.exports = validateParcel;
