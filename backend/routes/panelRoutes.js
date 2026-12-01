const express = require("express");
const router = express.Router();

const Panel = require("../models/Panel");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// =========================
// GET ALL SOLAR PANELS
// =========================
router.get("/", async (req, res) => {
  try {
    const panels = await Panel.find();
    res.status(200).json(panels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =========================
// GET SINGLE SOLAR PANEL
// =========================
router.get("/:id", async (req, res) => {
  try {
    const panel = await Panel.findById(req.params.id);

    if (!panel) {
      return res.status(404).json({ message: "Panel not found" });
    }

    res.status(200).json(panel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =========================
// ADD SOLAR PANEL (ADMIN ONLY)
// =========================
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const newPanel = new Panel(req.body);

    const savedPanel = await newPanel.save();

    res.status(201).json(savedPanel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =========================
// UPDATE SOLAR PANEL (ADMIN ONLY)
// =========================
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const updatedPanel = await Panel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPanel) {
      return res.status(404).json({ message: "Panel not found" });
    }

    res.status(200).json(updatedPanel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =========================
// DELETE SOLAR PANEL (ADMIN ONLY)
// =========================
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const deletedPanel = await Panel.findByIdAndDelete(req.params.id);

    if (!deletedPanel) {
      return res.status(404).json({ message: "Panel not found" });
    }

    res.status(200).json({ message: "Panel deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;