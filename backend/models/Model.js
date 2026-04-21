// backend/models/Model.js
import mongoose from "mongoose";

const modelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["draft", "published"],
    default: "draft"
  },
  cloudinaryUrl: { type: String, required: true },
  cloudinaryPublicId: { type: String, required: true },
  fileName: { type: String, required: true },
  config: {
    color: { type: String, default: "#ffffff" },
    metalness: { type: Number, default: 0.5 },
    roughness: { type: Number, default: 0.5 },
    textureUrl: { type: String, default: null },
    scale: { type: Object, default: { x: 1, y: 1, z: 1 } },
    rotation: { type: Object, default: { x: 0, y: 0, z: 0 } },
    position: { type: Object, default: { x: 0, y: 0, z: 0 } }
  },
  thumbnailUrl: String,
  tags: [{ type: String, trim: true }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  viewCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Model", modelSchema);