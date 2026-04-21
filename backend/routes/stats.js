// routes/stats.js
// Stats routes for user profiles and platform analytics

import express from "express";
import User from "../models/User.js";
import Project from "../models/Project.js";
import { getPlatformStats } from "../controllers/statsController.js";

const router = express.Router();

// ─── GET /api/stats/user/:username ──────────────────────────────────────────
// Aggregated stats for a user's public profile
// (followers, total models, likes, downloads, earnings, etc.)
router.get("/user/:username", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select("followers following earnings remixEarnings createdAt")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    // Aggregate stats from published projects
    const modelAgg = await Project.aggregate([
      { $match: { owner: user._id, status: "published" } },
      {
        $group: {
          _id: null,
          totalModels: { $sum: 1 },
          totalLikes: { $sum: "$likesCount" },
          totalViews: { $sum: "$viewsCount" },
          totalDownloads: { $sum: "$downloadsCount" },
        },
      },
    ]);

    const agg = modelAgg[0] || {};

    res.json({
      success: true,
      data: {
        followers: user.followers?.length || 0,
        following: user.following?.length || 0,
        totalModels: agg.totalModels || 0,
        totalLikes: agg.totalLikes || 0,
        totalViews: agg.totalViews || 0,
        totalEarnings: user.earnings || 0,
        remixEarnings: user.remixEarnings || 0,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ─── GET /api/stats/platform ────────────────────────────────────────────────
// Public platform-wide statistics (from your main route)
router.get("/platform", getPlatformStats);

export default router;