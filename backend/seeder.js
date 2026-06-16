/**
 * Run: node seeder.js
 * Seeds the services catalogue and creates a default admin account.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Service = require("./models/Service");
const User = require("./models/User");

const services = [
  { serviceName: "Battery Replacement", description: "Replace old or dead battery with a new one", price: 1500 },
  { serviceName: "Brake Service", description: "Full brake inspection and pad replacement", price: 800 },
  { serviceName: "Chain Adjustment", description: "Chain tension adjustment and lubrication", price: 400 },
  { serviceName: "Emergency Breakdown Assistance", description: "Emergency on-the-spot repair and assistance", price: 2000 },
  { serviceName: "General Servicing", description: "Comprehensive vehicle check and tune-up", price: 2500 },
  { serviceName: "Oil Change", description: "Engine oil and filter replacement", price: 1000 },
];

const seedDB = async () => {
  await connectDB();

  // Services
  for (const svc of services) {
    const exists = await Service.findOne({ serviceName: svc.serviceName });
    if (!exists) {
      await Service.create(svc);
      console.log(`✓ Seeded service: ${svc.serviceName}`);
    } else {
      console.log(`— Already exists: ${svc.serviceName}`);
    }
  }

  // Default admin
  const adminExists = await User.findOne({ role: "admin" });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      email: "admin@aayomechanic.com",
      phone: "9800000000",
      password: "Admin@1234",
      role: "admin",
    });
    console.log("✓ Admin created: admin@aayomechanic.com / Admin@1234");
  } else {
    console.log("— Admin already exists");
  }

  console.log("\nSeeding complete.");
  process.exit(0);
};

seedDB().catch((err) => {
  console.error(err);
  process.exit(1);
});
