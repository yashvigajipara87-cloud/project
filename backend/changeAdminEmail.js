
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");

async function changeAdminEmail() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const admin = await User.findOne({
      email: "hardik1@gmail.com",
      role: "admin",
    });

    if (!admin) {
      console.log("Admin account not found!");
      return;
    }

    admin.email = "solar.admin@gmail.com";
    await admin.save();

    console.log("Admin email updated successfully!");
    console.log("New email:", admin.email);
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

changeAdminEmail();
