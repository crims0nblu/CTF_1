import { v2 as cloudinary } from 'cloudinary';
import File from '../models/File.js';

export const uploadDesign = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileBuffer = req.file.buffer;
    const fileName = req.file.originalname;
    const extension = fileName.split('.').pop().toLowerCase();

    // Validate 3D file format
    if (!['glb', 'gltf'].includes(extension)) {
      return res.status(400).json({ message: 'Only .glb and .gltf files are supported' });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'raw',
        folder: 'custom-forge/designs',
        public_id: `design_${req.user._id}_${Date.now()}`,
      },
      async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error', error);
          return res.status(500).json({ message: 'File upload failed' });
        }

        const fileRecord = await File.create({
          owner: req.user._id,
          originalName: fileName,
          fileUrl: result.secure_url,
          fileType: extension,
          publicId: result.public_id,
          size: req.file.size,
        });

        res.json({ file: fileRecord });
      }
    );

    uploadStream.end(fileBuffer);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'File upload failed', error: error.message });
  }
};

export const listMyDesigns = async (req, res) => {
  try {
    const files = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ designs: files });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching designs', error: error.message });
  }
};

export const deleteDesign = async (req, res) => {
  try {
    const { fileId } = req.params;
    const file = await File.findById(fileId);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this file' });
    }

    // Delete from Cloudinary
    if (file.publicId) {
      await cloudinary.uploader.destroy(file.publicId, { resource_type: 'raw' });
    }

    await File.findByIdAndDelete(fileId);
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting file', error: error.message });
  }
};

export const getFileById = async (req, res) => {
  try {
    const { fileId } = req.params;
    const file = await File.findById(fileId);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching file', error: error.message });
  }
};