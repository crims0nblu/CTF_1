import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, required: true },
    publicId: { type: String, required: true },
    size: { type: Number, required: true },
  
    config: {
    color: String,
    metalness: Number,
    roughness: Number,
    position: { x: Number, y: Number, z: Number },
    rotation: { x: Number, y: Number, z: Number },
    scale: { x: Number, y: Number, z: Number },
    }
  
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('File', fileSchema);
