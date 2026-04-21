import User from '../models/User.js';
import Project from '../models/Project.js';

// ── GET /api/users/:username ─────────────────────────────────────────────────
// Permission-aware: owner sees extras, visitor sees public only
export const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -refreshToken -verificationCode -verificationCodeExpires')
      .lean();

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const viewerId = req.user?._id?.toString();
    const isOwner  = viewerId === user._id.toString();

    // Public stats
    const followerCount  = user.followers?.length  || 0;
    const followingCount = user.following?.length || 0;

    // Always count published projects
    const publishedCount = await Project.countDocuments({ owner: user._id, status: 'published' });

    // Build public response (strip arrays, keep counts)
    const publicData = {
      _id: user._id,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatar: user.avatar,
      location: user.location,
      website: user.website,
      links: user.links,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      followerCount,
      followingCount,
      publishedCount,
    };

    const permissions = { isOwner, canEdit: isOwner };

    // Owner-only additions
    if (isOwner) {
      publicData.email    = user.email;
      publicData.earnings = user.earnings;
      publicData.remixEarnings = user.remixEarnings;

      const draftCount = await Project.countDocuments({ owner: user._id, status: 'draft' });
      publicData.draftCount = draftCount;
    }

    // Check if requester follows this user
    const isFollowing = viewerId
      ? user.followers?.some(id => id.toString() === viewerId)
      : false;

    res.json({
      success: true,
      data: publicData,
      permissions,
      meta: { isFollowing },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/users/me ────────────────────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -refreshToken -verificationCode')
      .lean();

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── PATCH /api/users/me ──────────────────────────────────────────────────────
export const updateMe = async (req, res) => {
  try {
    const allowed = ['displayName', 'bio', 'location', 'website', 'links'];
    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Avatar from Cloudinary upload middleware
    if (req.file?.path) updates.avatar = req.file.path;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Kept for backwards-compat with userController imports in users.js route
export const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching projects', error: err.message });
  }
};

export const getMyPublishedProducts = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id, status: 'published' })
      .sort({ publishedAt: -1 }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching published products', error: err.message });
  }
};