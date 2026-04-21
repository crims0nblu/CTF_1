import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

// Use memory storage for buffer-to-Cloudinary streaming
const storage = multer.memoryStorage();

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
});

export const uploadToCloudinary = (fileBuffer, originalName, resourceType = "raw") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: resourceType === "raw" ? "3d-models" : "textures",
        resource_type: resourceType,
        public_id: `file-${Date.now()}-${originalName.replace(/[^a-zA-Z0-9.-]/g, "")}`,
        secure: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    // End the stream with the buffer
    uploadStream.end(fileBuffer);
  });
};