const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);


const express = require("express");
const cors = require("cors");
require("dotenv").config();


const connectDB = require("./config/db");
const panelRoutes = require("./routes/panelRoutes");
const authRoutes = require("./routes/authRoutes");
const billRoutes = require("./routes/billRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Main route
app.get("/", (req, res) => {
  res.send("Solar Management System Backend is Running!");
});

// Solar Panel API
app.use("/api/panels", panelRoutes);

// Authentication API
app.use("/api/auth", authRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/orders", orderRoutes);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
