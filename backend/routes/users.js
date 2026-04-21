// routes/users.js
// Handles user profile operations for the 3D Model Editor + Marketplace

import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import { cloudinary } from "../config/cloudinary.js";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { getMyProjects, getMyPublishedProducts } from "../controllers/userController.js";

const router = express.Router();

// ─── Multer + Cloudinary for Avatar Upload ──────────────────────────────────
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "3d-models/avatars",           // Organized folder
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 400, height: 400, crop: "fill" }],
  },
});

const uploadAvatar = multer({ storage: avatarStorage });

// ─── GET /api/users/me ──────────────────────────────────────────────────────
// Returns full profile of currently logged-in user (used by AuthContext)
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id)
      .select("-password -refreshToken")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ 
      success: true, 
      data: user 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ─── GET /api/users/:username ───────────────────────────────────────────────
// Public profile (for viewing other users or own profile)
router.get("/:username", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select("-password -refreshToken -email") // Hide sensitive data
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    // Add counts instead of full arrays for better performance
    user.followerCount = user.followers?.length || 0;
    user.followingCount = user.following?.length || 0;
    delete user.followers;
    delete user.following;

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ─── PUT /api/users/me ──────────────────────────────────────────────────────
// Update profile (including avatar upload)
router.put(
  "/me",
  protect,
  uploadAvatar.single("avatar"),
  async (req, res) => {
    try {
      const { displayName, bio, location, website } = req.body;
      const updateData = {};

      if (displayName !== undefined) updateData.displayName = displayName;
      if (bio !== undefined) updateData.bio = bio;
      if (location !== undefined) updateData.location = location;
      if (website !== undefined) updateData.website = website;

      // If new avatar uploaded
      if (req.file) {
        updateData.avatar = req.file.path; // Cloudinary secure_url
      }

      const user = await User.findByIdAndUpdate(
        req.user._id || req.user.id,
        { $set: updateData },
        { new: true, runValidators: true }
      ).select("-password -refreshToken");

      res.json({ success: true, data: user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }
);

// ─── Your Original Project Routes (Merged) ──────────────────────────────────

// Get user's saved/draft projects
router.get("/me/projects", protect, getMyProjects);

// Get user's published 3D models
router.get("/me/published", protect, getMyPublishedProducts);

// ─── Check Is-Following ─────────────────────────────────────────────────────
router.get("/:username/is-following", protect, async (req, res) => {
  try {
    const targetUser = await User.findOne({ username: req.params.username }).select("followers");
    if (!targetUser) return res.status(404).json({ message: "User not found" });
    const currentUserId = (req.user._id || req.user.id).toString();
    const isFollowing = targetUser.followers?.map(String).includes(currentUserId);
    res.json({ isFollowing });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ─── Follow / Unfollow Toggle ───────────────────────────────────────────────
router.post("/:username/follow", protect, async (req, res) => {
  try {
    const targetUser = await User.findOne({ username: req.params.username });
    if (!targetUser) return res.status(404).json({ message: "User not found" });

    const currentUserId = (req.user._id || req.user.id).toString();
    const targetUserId = targetUser._id.toString();

    if (currentUserId === targetUserId) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const isFollowing = targetUser.followers?.includes(currentUserId);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(targetUserId, { $pull: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: targetUserId } });
    } else {
      // Follow
      await User.findByIdAndUpdate(targetUserId, { $addToSet: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: targetUserId } });
    }

    res.json({ success: true, isFollowing: !isFollowing });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;