
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Panel = require("../models/Panel");
const Bill = require("../models/Bill");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// CUSTOMER: Place normal order OR custom panel request
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Only customers can place orders",
      });
    }

    const { panelId, panelName, capacity, price } = req.body;

    let orderData;

    // NORMAL ORDER FROM ADMIN PANEL SHOP
    if (panelId) {
      const panel = await Panel.findById(panelId);

      if (!panel) {
        return res.status(404).json({
          message: "Solar panel not found",
        });
      }

      orderData = {
        customerId: req.user.id,
        panelId: panel._id,
        panelName: panel.panelName,
        capacity: panel.capacity,
        price: panel.price,
        isCustom: false,
      };
    }

    // CUSTOM PANEL REQUEST FROM CUSTOMER
    else {
      const cleanName =
        typeof panelName === "string" ? panelName.trim() : "";

      const panelCapacity = Number(capacity);
      const panelPrice = Number(price);

      if (
        !cleanName ||
        !Number.isFinite(panelCapacity) ||
        !Number.isFinite(panelPrice) ||
        panelCapacity < 0.1 ||
        panelPrice < 0
      ) {
        return res.status(400).json({
          message: "Please enter valid panel name, capacity and price",
        });
      }

      orderData = {
        customerId: req.user.id,
        panelName: cleanName,
        capacity: panelCapacity,
        price: panelPrice,
        isCustom: true,
      };
    }

    const order = await Order.create(orderData);

    res.status(201).json({
      message: panelId
        ? "Order placed successfully"
        : "Custom solar panel request submitted successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CUSTOMER: View own orders
router.get("/my", protect, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const orders = await Order.find({
      customerId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ADMIN: View all orders
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ADMIN: Approve or reject order
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("customerId", "name email");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status === "Approved" && status !== "Approved") {
      return res.status(400).json({
        message: "An approved order cannot be changed",
      });
    }

    if (status === "Approved") {
      if (!order.customerId) {
        return res.status(404).json({
          message: "Customer account not found",
        });
      }

      let bill = await Bill.findOne({
        orderId: order._id,
      });

      if (!bill) {
        const billNumber =
          "SOL-" +
          Date.now() +
          "-" +
          Math.floor(Math.random() * 10000);

        bill = await Bill.create({
          billNumber,
          orderId: order._id,
          customerId: order.customerId._id,
          customerName: order.customerId.name,
          customerEmail: order.customerId.email,
          panelName: order.panelName,
          capacity: order.capacity,
          price: order.price,
          totalAmount: order.price,
          status: "Pending",
        });
      }

      order.status = "Approved";
      await order.save();

      return res.json({
        message: "Order approved and bill generated successfully",
        order,
        bill,
      });
    }

    order.status = status;
    await order.save();

    res.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A bill already exists for this order. Please refresh.",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

// ADMIN: Delete order
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const existingBill = await Bill.findOne({
      orderId: order._id,
    });

    if (existingBill) {
      return res.status(400).json({
        message: "This order has a bill and cannot be deleted",
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({
      message: "Order deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
