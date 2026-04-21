import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { uploadDesign, listMyDesigns, deleteDesign, getFileById } from '../controllers/fileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadModel } from '../middleware/upload.js';
import { upload } from '../config/cloudinary.js';
import File from '../models/File.js';

const memoryUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Memory-based multer for 3D model files (GLB/GLTF up to 100MB)
const glbMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split('.').pop().toLowerCase();
    if (['glb', 'gltf'].includes(ext)) cb(null, true);
    else cb(new Error('Only GLB and GLTF files are supported'));
  },
});

const router = express.Router();

// --- 3D Model Upload (memory → Cloudinary) ---
router.post('/upload', protect, glbMemory.single('file'), uploadDesign);
router.get('/me', protect, listMyDesigns);
router.get('/:fileId', protect, getFileById);
router.delete('/:fileId', protect, deleteDesign);

// --- NEW 3D CLOUDINARY UPLOAD ROUTE ---
// This matches the path: /api/files/upload-3d
router.post('/upload-3d', protect, upload.single('model'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded to Cloudinary" });
    }

    const newFile = new File({
      owner: req.user._id,
      originalName: req.file.originalname || 'design.glb',
      fileUrl: req.file.path,    // This is the secure URL from Cloudinary
      fileType: 'glb',
      publicId: req.file.filename,
      size: req.file.size || 0,
    });

    const savedFile = await newFile.save();
    res.status(201).json(savedFile);
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    res.status(500).json({ message: "Internal Server Error during 3D upload" });
  }
});

// backend/routes/files.js

// ─── Texture / Image Upload → Cloudinary ────────────────────────────────────
router.post('/upload-texture', protect, memoryUpload.single('texture'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No texture file provided' });

    const ext = req.file.originalname.split('.').pop().toLowerCase();
    if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      return res.status(400).json({ message: 'Only JPG, PNG, and WebP textures are supported' });
    }

    const streamUpload = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'custom-forge/textures', resource_type: 'image' },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });

    const result = await streamUpload();
    res.json({ textureUrl: result.secure_url, publicId: result.public_id });
  } catch (err) {
    console.error('Texture upload error:', err);
    res.status(500).json({ message: 'Texture upload failed', error: err.message });
  }
});

// Get all my designs (Saved + Published)
router.get('/my-designs', protect, async (req, res) => {
  try {
    const designs = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching designs" });
  }
});

// Get only published designs for the Marketplace
router.get('/marketplace', async (req, res) => {
  try {
    const published = await File.find({ isPublished: true })
      .populate('owner', 'username') // Show who made it
      .sort({ createdAt: -1 });
    res.json(published);
  } catch (error) {
    res.status(500).json({ message: "Error fetching marketplace" });
  }
});


export default router;