import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

// Import routes (ESM)
import authRoutes from "./routes/auth.js";
// import modelRoutes from "./routes/modelRoutes.js";
import userRoutes from "./routes/users.js";
import marketplaceRoutes from "./routes/marketplace.js";
import statsRoutes from "./routes/stats.js";
import fileRoutes from "./routes/files.js";
import postRoutes from "./routes/posts.js";
import projectRoutes from "./routes/projects.js";



// ─── Cloudinary Configuration ─────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

cloudinary.api.ping()
  .then((result) => {
    console.log("✅ Cloudinary Connected Successfully:", result.status);
  })
  .catch((error) => {
    console.error("❌ Cloudinary Connection Failed!");
    console.error(error.message);
  });

// ─── Express App Setup ───────────────────────────────
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "3D Model Editor Backend is running! 🔥"
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/projects", projectRoutes);

// ─── MongoDB + Server ────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");

    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`Frontend: ${process.env.CLIENT_URL || "http://localhost:5173"}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

