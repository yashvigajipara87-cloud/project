
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function resetPassword() {
  try {
    // Enter your new password here
    const newPassword = "admin123";

    if (
      newPassword === "hardik123" ||
      newPassword.length < 8
    ) {
      console.log("Please enter a new password of at least 8 characters.");
      return;
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    // Find your existing customer account
    const user = await User.findOne({
      email: "hardik1@gmail.com",
    });

    if (!user) {
      console.log("User not found.");
      return;
    }

    // Change customer to admin
    user.role = "admin";

    // Encrypt the new password
    user.password = await bcrypt.hash(newPassword, 10);

    // Save changes
    await user.save();

    console.log("Admin account updated successfully!");
    console.log("Email:", user.email);
    console.log("Role:", user.role);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetPassword();
