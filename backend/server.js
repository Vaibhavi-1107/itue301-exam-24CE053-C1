require("dotenv").config();
const connectDB = require("./config/db");
const registerNotificationListener = require("./listeners/notificationListener");
const app = require("./app");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    registerNotificationListener();

    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
