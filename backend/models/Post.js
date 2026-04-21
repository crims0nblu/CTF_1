import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  content: { type: String, required: true, trim: true, maxlength: 10000 },
  image: { type: String, default: '' },
  tags: [{ type: String, trim: true }],

  // Optional link to a project/product
  projectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null, index: true },

  // Thread support
  isThread: { type: Boolean, default: false },
  parentPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null, index: true },
  category: {
    type: String,
    enum: ['Discussion', 'Feedback', 'Collaboration', 'Showcase', 'Tutorial', 'General'],
    default: 'General',
  },

  // Engagement
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  savesCount: { type: Number, default: 0 },
  sharesCount: { type: Number, default: 0 },
  viewsCount: { type: Number, default: 0 },

  comments: [commentSchema],
  commentsCount: { type: Number, default: 0 },

  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public',
  },
}, { timestamps: true });

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ projectRef: 1 });
postSchema.index({ likesCount: -1, createdAt: -1 });
postSchema.index({ title: 'text', content: 'text', tags: 'text' });

export default mongoose.model('Post', postSchema);