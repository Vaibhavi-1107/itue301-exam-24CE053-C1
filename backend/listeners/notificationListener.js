const parcelEvents = require("../events/parcelEvents");

let isRegistered = false;

function registerNotificationListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on("parcel-booked", async (payload) => {
    try {
      const { trackingId, destinationCity, email } = payload || {};
      const startTime = new Date().toISOString();
      console.log(
        `[NOTIFY] start [${startTime}] trackingId=${trackingId} destination=${destinationCity} email=${email || "N/A"}`
      );

      // Simulate SMS notification processing with a 2-second non-blocking delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(
        `[NOTIFY] done [${doneTime}] trackingId=${trackingId} destination=${destinationCity} email=${email || "N/A"}`
      );
    } catch (err) {
      console.error("[NOTIFY] error:", err.message);
    }
  });
}

module.exports = registerNotificationListener;
