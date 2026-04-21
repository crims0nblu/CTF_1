// backend/models/Project.js
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
  modelUrl: { type: String, required: true },
  modelPublicId: { type: String },
  thumbnailUrl: { type: String },
  editorState: {
    color: { type: String, default: "#ffffff" },
    metalness: { type: Number, default: 0.5 },
    roughness: { type: Number, default: 0.5 },
    wireframe: { type: Boolean, default: false },
    position: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 }
    },
    rotation: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 }
    },
    scale: {
      x: { type: Number, default: 1 },
      y: { type: Number, default: 1 },
      z: { type: Number, default: 1 }
    },
    textureUrl: { type: String, default: null }
  },
  category: { type: String },
  tags: [{ type: String }],
  price: { type: Number, default: 0 },
  isRemixable: { type: Boolean, default: true },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  savesCount: { type: Number, default: 0 },
  viewsCount: { type: Number, default: 0 },
  downloadsCount: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  forkedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  publishedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model('Project', projectSchema);