// models/Product.js
// Why: defines marketplace product documents with Cloudinary references

import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, maxlength: 2000 },
    category: { type: String, required: true },
    price: { type: Number, default: 0, min: 0 },

    // Cloudinary: store publicId, not full URL
    // Why: publicIds are stable; full URLs include transformations that can change
    thumbnailPublicId: { type: String, default: null },
    modelPublicId: { type: String, default: null },
    // Fallback: if already full URL from older records
    thumbnail: { type: String, default: null },
    modelUrl: { type: String, default: null },

    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",   // enables .populate("creator") in queries
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    stats: {
      likes: { type: Number, default: 0 },
      downloads: { type: Number, default: 0 },
      views: { type: Number, default: 0 },
      remixes: { type: Number, default: 0 },
    },

    earnings: { type: Number, default: 0 },      // revenue from sales
    remixEarnings: { type: Number, default: 0 }, // royalties from remixes

    tags: [{ type: String, trim: true }],
    license: { type: String, default: "standard" },

    // For remix lineage
    remixOf: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    remixDepth: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ─── Indexes for common query patterns ───────────────────────────────────────
// Why: compound index speeds up "published products by creator" queries
productSchema.index({ creator: 1, status: 1 });
// Why: text index enables $text search across name and description
productSchema.index({ name: "text", description: "text" });

export default mongoose.model("Product", productSchema);