
const express = require("express");
const router = express.Router();

const Color = require("../models/Color");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get all active colours - logged-in users
router.get("/", authMiddleware, async (req, res) => {
  try {
    const colors = await Color.find({ isActive: true }).sort({
      name: 1,
    });

    res.status(200).json(colors);
  } catch (error) {
    console.error("Fetch Colors Error:", error);
    res.status(500).json({
      message: "Unable to fetch colors",
    });
  }
});

// Add new colour - Admin only
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, hex, category, description } = req.body;

    if (!name || !hex) {
      return res.status(400).json({
        message: "Color name and HEX code are required",
      });
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      return res.status(400).json({
        message: "Please enter a valid HEX color code",
      });
    }

    const color = await Color.create({
      name: name.trim(),
      hex,
      category,
      description,
    });

    res.status(201).json({
      message: "Color added successfully",
      color,
    });
  } catch (error) {
    console.error("Add Color Error:", error);
    res.status(500).json({
      message: "Unable to add color",
    });
  }
});

// Delete colour - Admin only
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const color = await Color.findById(req.params.id);

      if (!color) {
        return res.status(404).json({
          message: "Color not found",
        });
      }

      // Soft delete: colour database mein rahega,
      // lekin users ki library mein nahi dikhega.
      color.isActive = false;
      await color.save();

      res.status(200).json({
        message: "Color deleted successfully",
      });
    } catch (error) {
      console.error("Delete Color Error:", error);
      res.status(500).json({
        message: "Unable to delete color",
      });
    }
  }
);

module.exports = router;
