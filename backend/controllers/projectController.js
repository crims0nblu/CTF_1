// controllers/projectController.js
// ESM version

import Project from "../models/Project.js";

// ── GET /api/projects/me ─────────────────────────────────────────────────────
export const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .select("-likedBy -savedBy")
      .sort({ updatedAt: -1 })
      .lean();

    res.json({
      success: true,
      data: projects,
      count: projects.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching projects",
      error: err.message,
    });
  }
};

// ── GET /api/projects/public ─────────────────────────────────────────────────
export const getPublicProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = { status: "published" };

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate("owner", "username displayName avatar isVerified")
        .select("-likedBy -savedBy -editorState")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: projects,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching public projects",
      error: err.message,
    });
  }
};

// ── GET /api/projects/:id ────────────────────────────────────────────────────
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "username displayName avatar isVerified")
      .lean();

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const viewerId = req.user?._id?.toString();
    const ownerId = project.owner?._id?.toString() || project.owner;
    const isOwner = viewerId === ownerId;

    // Non-owners can only see published projects
    if (!isOwner && project.status !== "published") {
      return res.status(403).json({ success: false, message: "Project is not published" });
    }

    // Increment view count (fire and forget)
    Project.findByIdAndUpdate(req.params.id, { $inc: { viewsCount: 1 } }).exec();

    // Remove editorState for non-owners
    if (!isOwner) {
      delete project.editorState;
    }

    res.json({
      success: true,
      data: project,
      permissions: { isOwner, canEdit: isOwner, canPublish: isOwner },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error fetching project",
      error: err.message,
    });
  }
};

// ── POST /api/projects ───────────────────────────────────────────────────────
export const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      modelUrl,
      modelPublicId,
      thumbnailUrl,
      category,
      tags,
      price,
      isRemixable,
    } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }

    const project = await Project.create({
      owner: req.user._id,
      title: title.trim(),
      description: description || "",
      modelUrl: modelUrl || "",
      modelPublicId: modelPublicId || "",
      thumbnailUrl: thumbnailUrl || "",
      category: category || "Custom Models",
      tags: tags || [],
      price: price || 0,
      isRemixable: isRemixable !== false,
      status: "draft",
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error creating project",
      error: err.message,
    });
  }
};

// ── PATCH /api/projects/:id ──────────────────────────────────────────────────
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    if (!isOwner) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const allowedFields = [
      "title",
      "description",
      "modelUrl",
      "modelPublicId",
      "thumbnailUrl",
      "thumbnailPublicId",
      "category",
      "tags",
      "price",
      "isRemixable",
      "editorState",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    // Deep merge editorState
    if (req.body.editorState && typeof req.body.editorState === "object") {
      project.editorState = {
        ... (project.editorState || {}),
        ...req.body.editorState,
      };
    }

    project.version = (project.version || 1) + 1;
    await project.save();

    res.json({ success: true, data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error updating project",
      error: err.message,
    });
  }
};

// ── POST /api/projects/:id/publish ───────────────────────────────────────────
export const publishProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (!project.modelUrl) {
      return res.status(400).json({ success: false, message: "Model URL is required before publishing" });
    }
    if (!project.description || project.description.trim().length < 20) {
      return res.status(400).json({ success: false, message: "Description must be at least 20 characters" });
    }
    if (!project.category) {
      return res.status(400).json({ success: false, message: "Category is required before publishing" });
    }
    if (!project.tags || project.tags.length === 0) {
      return res.status(400).json({ success: false, message: "At least one tag is required before publishing" });
    }

    // Allow overriding metadata at publish time
    if (req.body.description) project.description = req.body.description;
    if (req.body.category) project.category = req.body.category;
    if (req.body.tags) project.tags = req.body.tags;
    if (req.body.price !== undefined) project.price = req.body.price;

    project.status = "published";
    project.publishedAt = project.publishedAt || new Date();
    await project.save();

    res.json({ success: true, data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error publishing project",
      error: err.message,
    });
  }
};

// ── POST /api/projects/:id/unpublish ─────────────────────────────────────────
export const unpublishProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    project.status = "draft";
    await project.save();

    res.json({ success: true, data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error unpublishing project",
      error: err.message,
    });
  }
};

// ── POST /api/projects/:id/fork ──────────────────────────────────────────────
export const forkProject = async (req, res) => {
  try {
    const original = await Project.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (original.status !== "published" || !original.isRemixable) {
      return res.status(403).json({ success: false, message: "Project is not available for forking" });
    }

    const fork = await Project.create({
      owner: req.user._id,
      title: `${original.title} (Fork)`,
      description: original.description,
      modelUrl: original.modelUrl,
      modelPublicId: original.modelPublicId,
      thumbnailUrl: original.thumbnailUrl,
      editorState: { ...(original.editorState?.toObject?.() || original.editorState || {}) },
      category: original.category,
      tags: original.tags,
      price: 0,
      isRemixable: true,
      status: "draft",
      forkedFrom: original._id,
    });

    res.status(201).json({ success: true, data: fork });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error forking project", error: err.message });
  }
};

// ── DELETE /api/projects/:id ─────────────────────────────────────────────────
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Project deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error deleting project",
      error: err.message,
    });
  }
};

// ── POST /api/projects/:id/like ──────────────────────────────────────────────
export const toggleLike = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = project.likedBy.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      project.likedBy.pull(req.user._id);
      project.likesCount = Math.max(0, (project.likesCount || 0) - 1);
    } else {
      project.likedBy.addToSet(req.user._id);
      project.likesCount = (project.likesCount || 0) + 1;
    }

    await project.save();
    res.json({
      success: true,
      liked: !alreadyLiked,
      likesCount: project.likesCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error toggling like",
      error: err.message,
    });
  }
};

// ── POST /api/projects/:id/save ──────────────────────────────────────────────
export const toggleSave = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const userId = req.user._id.toString();
    const alreadySaved = project.savedBy.some((id) => id.toString() === userId);

    if (alreadySaved) {
      project.savedBy.pull(req.user._id);
      project.savesCount = Math.max(0, (project.savesCount || 0) - 1);
    } else {
      project.savedBy.addToSet(req.user._id);
      project.savesCount = (project.savesCount || 0) + 1;
    }

    await project.save();
    res.json({
      success: true,
      saved: !alreadySaved,
      savesCount: project.savesCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error toggling save",
      error: err.message,
    });
  }
};
