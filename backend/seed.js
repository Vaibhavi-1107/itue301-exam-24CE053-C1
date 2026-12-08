require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hub = require("./models/Hub");

const SAMPLE_HUBS = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Mumbai West Hub",
    city: "Mumbai",
    pincode: "400001",
    isOperational: true,
  },
  {
    name: "Surat South Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: false,
  },
  {
    name: "Bengaluru Tech Hub",
    city: "Bengaluru",
    pincode: "560001",
    isOperational: true,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(SAMPLE_HUBS);

    console.log(`Seeded ${inserted.length} hubs (including 1 non-operational hub).`);
    inserted.forEach((hub) => {
      console.log(`- ${hub.name} (${hub.city}, ${hub.pincode}) | operational=${hub.isOperational}`);
    });
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
