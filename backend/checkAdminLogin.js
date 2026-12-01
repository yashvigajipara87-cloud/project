
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function checkLogin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({
      email: "hardik1@gmail.com",
    });

    if (!user) {
      console.log("Account not found!");
      return;
    }

    console.log("Account found!");
    console.log("Email:", user.email);
    console.log("Role:", user.role);

    rl.question("Enter your new Admin password: ", async (password) => {
      const matched = await bcrypt.compare(password, user.password);

      console.log(
        matched
          ? "PASSWORD MATCHED!"
          : "PASSWORD DOES NOT MATCH!"
      );

      rl.close();
      await mongoose.disconnect();
    });
  } catch (error) {
    console.log("Error:", error.message);
    rl.close();
    await mongoose.disconnect();
  }
}

checkLogin();
