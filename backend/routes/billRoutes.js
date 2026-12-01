const express = require("express");
const router = express.Router();

const Bill = require("../models/Bill");
const User = require("../models/User");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// =========================
// CREATE BILL (ADMIN ONLY)
// =========================
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      customerId,
      panelName,
      capacity,
      price,
    } = req.body;

    if (!customerId || !panelName || capacity == null || price == null) {
      return res.status(400).json({
        message: "All bill fields are required",
      });
    }

    if (
      !Number.isFinite(Number(capacity)) ||
      Number(capacity) <= 0 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: "Invalid capacity or price",
      });
    }

    // Find the customer
    const customer = await User.findById(customerId);

    if (!customer || customer.role !== "customer") {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // Generate bill number
    const billNumber =
      "SOL-" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 1000);

    // Create bill
    const bill = await Bill.create({
      billNumber,
      customerId: customer._id,
      customerName: customer.name,
      customerEmail: customer.email,
      panelName,
      capacity: Number(capacity),
      price: Number(price),
      totalAmount: Number(price),
      status: "Pending",
    });

    res.status(201).json({
      message: "Bill created successfully",
      bill,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
// ADMIN: Get customers for billing dropdown
router.get("/customers", protect, adminOnly, async (req, res) => {
  try {
    const customers = await User.find({ role: "customer" })
      .select("name email");

    res.json(customers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// GET ALL BILLS (ADMIN ONLY)
// =========================
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// GET MY BILLS (CUSTOMER)
// =========================
router.get("/my", protect, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Customer access only",
      });
    }

    const bills = await Bill.find({
      customerId: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// UPDATE BILL STATUS (ADMIN ONLY)
// =========================
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Paid"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Paid or Pending",
      });
    }

    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!bill) {
      return res.status(404).json({
        message: "Bill not found",
      });
    }

    res.status(200).json({
      message: "Bill status updated successfully",
      bill,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// DELETE BILL (ADMIN ONLY)
// =========================
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);

    if (!bill) {
      return res.status(404).json({
        message: "Bill not found",
      });
    }

    res.status(200).json({
      message: "Bill deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;