// backend/routes/marketplace.js
// Unified marketplace backed by the Project model.
import express from "express";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { protect, optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

const normalize = (p) => ({
  ...p,
  name: p.title,
  creator: p.owner,
  thumbnail: p.thumbnailUrl || null,
  stats: {
    likes: p.likesCount || 0,
    downloads: p.downloadsCount || 0,
    views: p.viewsCount || 0,
    remixes: 0,
  },
});

// ── GET /api/marketplace ─────────────────────────────────────────────────────
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { category, search, sortBy, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const filter = { status: "published" };
    if (category && category !== "all") filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }
    let sort = { publishedAt: -1 };
    if (sortBy === "popular") sort = { likesCount: -1, viewsCount: -1 };
    if (sortBy === "price-low") sort = { price: 1 };
    if (sortBy === "price-high") sort = { price: -1 };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate("owner", "username displayName avatar isVerified")
        .select("-likedBy -savedBy -editorState")
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Project.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products: projects.map(normalize),
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/marketplace/user/published ──────────────────────────────────────
router.get("/user/published", protect, async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id, status: "published" })
      .sort({ publishedAt: -1 }).lean();
    res.json({ success: true, products: projects.map(normalize) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/marketplace/user/:username ──────────────────────────────────────
router.get("/user/:username", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select("_id username displayName avatar");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const projects = await Project.find({ owner: user._id, status: "published" })
      .sort({ publishedAt: -1 }).lean();
    const products = projects.map((p) => ({
      ...normalize(p),
      creator: { _id: user._id, username: user.username, displayName: user.displayName, avatar: user.avatar },
    }));
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/marketplace/:id ─────────────────────────────────────────────────
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "username displayName avatar isVerified")
      .lean();
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    if (project.status !== "published") {
      const viewerId = req.user?._id?.toString();
      const ownerId = project.owner?._id?.toString();
      if (viewerId !== ownerId) return res.status(403).json({ success: false, message: "Not published" });
    }
    Project.findByIdAndUpdate(req.params.id, { $inc: { viewsCount: 1 } }).exec();
    res.json({ success: true, data: normalize(project) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/marketplace/:id/like ───────────────────────────────────────────
router.post("/:id/like", protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Not found" });
    const userId = req.user._id;
    const liked = project.likedBy.some((id) => id.toString() === userId.toString());
    if (liked) {
      project.likedBy.pull(userId);
      project.likesCount = Math.max(0, project.likesCount - 1);
    } else {
      project.likedBy.addToSet(userId);
      project.likesCount += 1;
    }
    await project.save();
    res.json({ success: true, liked: !liked, likesCount: project.likesCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/marketplace/:id/download ───────────────────────────────────────
router.post("/:id/download", protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Not found" });
    project.downloadsCount = (project.downloadsCount || 0) + 1;
    await project.save();
    res.json({ success: true, downloadUrl: project.modelUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;