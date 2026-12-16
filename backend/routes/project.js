
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const Project = require("../models/Project");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create uploads folder automatically
const uploadPath = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Image storage settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

// Allow image files only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// UPLOAD ROOM PHOTO
router.post(
  "/upload",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a room photo",
        });
      }

      const project = await Project.create({
        user: req.user.id,
        title: req.body.title || "My Room Design",
        image: `/uploads/${req.file.filename}`,
      });

      res.status(201).json({
        message: "Room photo uploaded successfully!",
        project,
      });
    } catch (error) {
      console.error("Upload Error:", error);

      res.status(500).json({
        message: "Photo upload failed",
      });
    }
  }
);

// SAVE PAINTED DESIGN
router.post("/:id/save-design", authMiddleware, async (req, res) => {
  try {
    const { imageData, title } = req.body;

    if (!imageData || typeof imageData !== "string") {
      return res.status(400).json({
        message: "Please provide a painted design image",
      });
    }

    // Only accept PNG image data
    const match = imageData.match(
      /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/
    );

    if (!match) {
      return res.status(400).json({
        message: "Invalid image format. Please use PNG.",
      });
    }

    const originalProject = await Project.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!originalProject) {
      return res.status(404).json({
        message: "Original project not found",
      });
    }

    const imageBuffer = Buffer.from(match[1], "base64");

    if (imageBuffer.length === 0 || imageBuffer.length > 7 * 1024 * 1024) {
      return res.status(400).json({
        message: "Image must be smaller than 7 MB",
      });
    }

    const filename = `${crypto.randomUUID()}.png`;
    const imagePath = path.join(uploadPath, filename);

    await fs.promises.writeFile(imagePath, imageBuffer);

    const savedProject = await Project.create({
      user: req.user.id,
      title: title || `${originalProject.title} - Painted Design`,
      image: `/uploads/${filename}`,
      status: "completed",
    });

    res.status(201).json({
      message: "Painted design saved successfully!",
      project: savedProject,
    });
  } catch (error) {
    console.error("Save Design Error:", error);

    res.status(500).json({
      message: "Unable to save painted design",
    });
  }
});

// GET LOGGED-IN USER'S PROJECTS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      projects,
    });
  } catch (error) {
    console.error("Fetch Projects Error:", error);

    res.status(500).json({
      message: "Unable to fetch projects",
    });
  }
});

// DELETE A PROJECT
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    await Project.deleteOne({ _id: project._id });

    const filename = path.basename(project.image);
    const imagePath = path.join(uploadPath, filename);

    try {
      await fs.promises.unlink(imagePath);
    } catch (fileError) {
      if (fileError.code !== "ENOENT") {
        console.error("Image deletion error:", fileError);
      }
    }

    res.status(200).json({
      message: "Project deleted successfully!",
    });
  } catch (error) {
    console.error("Delete Project Error:", error);

    res.status(500).json({
      message: "Unable to delete project",
    });
  }
});

module.exports = router;
