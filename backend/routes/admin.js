
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Project = require("../models/Project");
const Color = require("../models/Color");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin dashboard statistics
router.get("/stats", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProjects = await Project.countDocuments();
    const totalColors = await Color.countDocuments({ isActive: true });

    const recentUsers = await User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalUsers,
      totalProjects,
      totalColors,
      recentUsers,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);
    res.status(500).json({
      message: "Unable to load admin dashboard",
    });
  }
});

// Get all registered users - Admin only
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({ users });
  } catch (error) {
    console.error("Fetch Users Error:", error);
    res.status(500).json({
      message: "Unable to fetch users",
    });
  }
});

// Get all projects from all users - Admin only
router.get("/projects", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ projects });
  } catch (error) {
    console.error("Fetch All Projects Error:", error);
    res.status(500).json({
      message: "Unable to fetch projects",
    });
  }
});

// Delete any project - Admin only
router.delete("/projects/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete Project Error:", error);
    res.status(500).json({
      message: "Unable to delete project",
    });
  }
});

module.exports = router;
