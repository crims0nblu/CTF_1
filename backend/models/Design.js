import mongoose from 'mongoose';

const DesignSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  modelUrl: { type: String, required: true }, // The link from Cloudinary
  thumbnail: { type: String },               // We can add this later
  color: { type: String, default: '#ffffff' },
  price: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Design', DesignSchema);