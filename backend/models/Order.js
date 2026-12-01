
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Optional for customer-created custom panels
    panelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Panel",
      required: false,
    },

    panelName: {
      type: String,
      required: true,
      trim: true,
    },

    capacity: {
      type: Number,
      required: true,
      min: 0.1,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Identifies manually submitted customer panels
    isCustom: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
