// config/cloudinary.js
// Centralized Cloudinary configuration for the entire 3D Model Editor app

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

// ─── Configure Cloudinary ───────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,                    // Always use HTTPS URLs
});

// ─── Multer Storage for GLB/GLTF uploads ────────────────────────────────────
// Why: resource_type: 'raw' is more reliable for 3D model files (.glb, .gltf)
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "3d-models",                    // Clean folder name
    resource_type: "raw",                   // Important for .glb files
    public_id: (req, file) => {
      const timestamp = Date.now();
      const safeName = file.originalname
        .replace(/\s+/g, "-")               // Replace spaces with hyphens
        .replace(/[^a-zA-Z0-9.-]/g, "");    // Remove special characters
      return `model-${timestamp}-${safeName}`;
    },
    // Optional: limit file size (in bytes) - 50MB max recommended
    // transformation: [] // You can add transformations later if needed
  },
});

// Create multer upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB limit (good for most GLB files)
  },
});

export { cloudinary, upload };