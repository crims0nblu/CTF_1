import User from '../models/User.js';
import Project from '../models/Project.js';
import Post from '../models/Post.js';

// ── GET /api/stats/user/:username ────────────────────────────────────────────
export const getUserStats = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('_id followers following earnings remixEarnings').lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [publishedProjects, totalLikesAgg, totalDownloadsAgg] = await Promise.all([
      Project.find({ owner: user._id, status: 'published' }).select('likesCount downloadsCount sharesCount').lean(),
      Project.aggregate([
        { $match: { owner: user._id, status: 'published' } },
        { $group: { _id: null, total: { $sum: '$likesCount' } } },
      ]),
      Project.aggregate([
        { $match: { owner: user._id, status: 'published' } },
        { $group: { _id: null, total: { $sum: '$downloadsCount' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        followers: user.followers?.length || 0,
        following: user.following?.length || 0,
        totalProjects: publishedProjects.length,
        totalLikes: totalLikesAgg[0]?.total || 0,
        totalDownloads: totalDownloadsAgg[0]?.total || 0,
        totalEarnings: user.earnings || 0,
        remixEarnings: user.remixEarnings || 0,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/stats/feed ──────────────────────────────────────────────────────
// Trending feed: mix of recent posts + trending projects
export const getFeed = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;
    const type  = req.query.type || 'all'; // all | products | posts

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    let feedItems = [];

    if (type === 'all' || type === 'products') {
      const projects = await Project.find({ status: 'published', publishedAt: { $gte: sevenDaysAgo } })
        .populate('owner', 'username displayName avatar isVerified')
        .select('-likedBy -savedBy -editorState')
        .sort({ likesCount: -1, viewsCount: -1, publishedAt: -1 })
        .limit(limit)
        .lean();
      feedItems.push(...projects.map(p => ({ ...p, _feedType: 'product' })));
    }

    if (type === 'all' || type === 'posts') {
      const posts = await Post.find({ visibility: 'public', parentPost: null, createdAt: { $gte: sevenDaysAgo } })
        .populate('author', 'username displayName avatar isVerified')
        .select('-likedBy -savedBy -comments')
        .sort({ likesCount: -1, commentsCount: -1, createdAt: -1 })
        .limit(limit)
        .lean();
      feedItems.push(...posts.map(p => ({ ...p, _feedType: 'post' })));
    }

    // Sort mixed feed by a trending score
    feedItems.sort((a, b) => {
      const scoreA = (a.likesCount || 0) * 3 + (a.viewsCount || a.viewsCount || 0) + (a.commentsCount || 0) * 2;
      const scoreB = (b.likesCount || 0) * 3 + (b.viewsCount || b.viewsCount || 0) + (b.commentsCount || 0) * 2;
      return scoreB - scoreA;
    });

    const paginated = feedItems.slice(skip, skip + limit);

    res.json({
      success: true,
      data: paginated,
      pagination: { page, limit, total: feedItems.length, pages: Math.ceil(feedItems.length / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/stats/platform ──────────────────────────────────────────────────
export const getPlatformStats = async (req, res) => {
  try {
    const [totalUsers, totalProjects, totalPosts] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments({ status: 'published' }),
      Post.countDocuments({ visibility: 'public' }),
    ]);

    res.json({ success: true, data: { totalUsers, totalProjects, totalPosts } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/search?q= ───────────────────────────────────────────────────────
export const search = async (req, res) => {
  try {
    const q = req.query.q?.trim();
    if (!q) return res.json({ success: true, data: { users: [], projects: [], posts: [] } });

    const regex = new RegExp(q, 'i');
    const limit = 8;

    const [users, projects, posts] = await Promise.all([
      User.find({ $or: [{ username: regex }, { displayName: regex }] })
        .select('username displayName avatar isVerified')
        .limit(limit).lean(),
      Project.find({ status: 'published', $or: [{ title: regex }, { tags: regex }] })
        .populate('owner', 'username avatar')
        .select('title thumbnailUrl category price owner likesCount')
        .limit(limit).lean(),
      Post.find({ visibility: 'public', $or: [{ title: regex }, { content: regex }] })
        .populate('author', 'username avatar')
        .select('title content author likesCount createdAt')
        .limit(limit).lean(),
    ]);

    res.json({ success: true, data: { users, projects, posts } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};