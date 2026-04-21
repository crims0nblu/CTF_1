import Post from '../models/Post.js';

// ── GET /api/posts ───────────────────────────────────────────────────────────
export const getAllPosts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;
    const sort  = req.query.sort || 'recent';

    const sortMap = {
      recent:   { createdAt: -1 },
      trending: { likesCount: -1, createdAt: -1 },
      top:      { likesCount: -1, commentsCount: -1 },
    };

    const filter = { visibility: 'public', parentPost: null };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.projectRef) filter.projectRef = req.query.projectRef;
    if (req.query.search) filter.$text = { $search: req.query.search };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'username displayName avatar isVerified')
        .populate('projectRef', 'title thumbnailUrl status')
        .select('-likedBy -savedBy -comments')
        .sort(sortMap[sort] || sortMap.recent)
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching posts', error: err.message });
  }
};

// ── GET /api/posts/:id ───────────────────────────────────────────────────────
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username displayName avatar isVerified')
      .populate('projectRef', 'title thumbnailUrl modelUrl status')
      .populate('comments.author', 'username displayName avatar')
      .lean();

    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    Post.findByIdAndUpdate(req.params.id, { $inc: { viewsCount: 1 } }).exec();

    // Fetch replies
    const replies = await Post.find({ parentPost: req.params.id })
      .populate('author', 'username displayName avatar isVerified')
      .select('-likedBy -savedBy')
      .sort({ createdAt: 1 })
      .lean();

    res.json({ success: true, data: { ...post, replies } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching post', error: err.message });
  }
};

// ── GET /api/posts/user/:userId ──────────────────────────────────────────────
export const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId, visibility: 'public' })
      .populate('author', 'username displayName avatar')
      .select('-likedBy -savedBy -comments')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching user posts', error: err.message });
  }
};

// ── POST /api/posts ──────────────────────────────────────────────────────────
export const createPost = async (req, res) => {
  try {
    const { title, content, image, tags, isThread, parentPost, projectRef, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const post = await Post.create({
      author: req.user._id,
      title: title.trim(),
      content: content.trim(),
      image: image || '',
      tags: tags || [],
      isThread: isThread || false,
      parentPost: parentPost || null,
      projectRef: projectRef || null,
      category: category || 'General',
    });

    await post.populate('author', 'username displayName avatar isVerified');
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating post', error: err.message });
  }
};

// ── PUT /api/posts/:id ───────────────────────────────────────────────────────
export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, content, tags } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (tags !== undefined) post.tags = tags;

    await post.save();
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating post', error: err.message });
  }
};

// ── DELETE /api/posts/:id ────────────────────────────────────────────────────
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting post', error: err.message });
  }
};

// ── POST /api/posts/:id/comment ──────────────────────────────────────────────
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ success: false, message: 'Comment text is required' });

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        $push: { comments: { author: req.user._id, text: text.trim() } },
        $inc: { commentsCount: 1 },
      },
      { new: true }
    ).populate('comments.author', 'username displayName avatar');

    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    res.json({ success: true, data: post.comments[post.comments.length - 1] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error adding comment', error: err.message });
  }
};

// ── POST /api/posts/:id/like ─────────────────────────────────────────────────
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const userId = req.user._id.toString();
    const alreadyLiked = post.likedBy.map(id => id.toString()).includes(userId);

    if (alreadyLiked) {
      post.likedBy.pull(req.user._id);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      post.likedBy.addToSet(req.user._id);
      post.likesCount += 1;
    }

    await post.save();
    res.json({ success: true, liked: !alreadyLiked, likesCount: post.likesCount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error toggling like', error: err.message });
  }
};

// ── POST /api/posts/:id/save ─────────────────────────────────────────────────
export const toggleSave = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const userId = req.user._id.toString();
    const alreadySaved = post.savedBy.map(id => id.toString()).includes(userId);

    if (alreadySaved) {
      post.savedBy.pull(req.user._id);
      post.savesCount = Math.max(0, post.savesCount - 1);
    } else {
      post.savedBy.addToSet(req.user._id);
      post.savesCount += 1;
    }

    await post.save();
    res.json({ success: true, saved: !alreadySaved, savesCount: post.savesCount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error toggling save', error: err.message });
  }
};

// ── POST /api/posts/:id/share ────────────────────────────────────────────────
export const sharePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { sharesCount: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, sharesCount: post.sharesCount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error sharing post', error: err.message });
  }
};