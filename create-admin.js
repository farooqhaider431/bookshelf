// Run once: npm run create-admin
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Add ADMIN_EMAIL and ADMIN_PASSWORD to .env");
  await connectDB();
  if (await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })) {
    console.log("That email already exists, nothing changed");
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({ name: "Admin", email: ADMIN_EMAIL, passwordHash, role: "admin" });
    console.log("Admin created");
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.log(err.message);
  process.exit(1);
});
