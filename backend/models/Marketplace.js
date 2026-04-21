// backend/routes/marketplace.js
import express from "express";
import { upload, uploadToCloudinary } from "../utils/uploadModel.js";
import Model from "../models/Model.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// SAVE/PUBLISH Logic with Presets and Textures
router.post(
  "/publish",
  protect,
  upload.fields([
    { name: "model", maxCount: 1 },
    { name: "texture", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { title, config, fileName } = req.body;
      let modelUrl = "";
      let textureUrl = "";

      // 1. Upload the 3D Model (.glb)
      if (req.files["model"]) {
        const modelResult = await uploadToCloudinary(
          req.files["model"][0].buffer,
          req.files["model"][0].originalname,
          "raw"
        );
        modelUrl = modelResult.secure_url;
      } else {
        return res.status(400).json({ message: "Model file is required" });
      }

      // 2. Upload the Texture Image (if provided)
      if (req.files["texture"]) {
        const texResult = await uploadToCloudinary(
          req.files["texture"][0].buffer,
          req.files["texture"][0].originalname,
          "image"
        );
        textureUrl = texResult.secure_url;
      }

      // 3. Parse and update config with the new texture URL
      const finalConfig = JSON.parse(config || "{}");
      if (textureUrl) finalConfig.textureUrl = textureUrl;

      // 4. Save to Database
      const newModel = await Model.create({
        title,
        fileName,
        owner: req.user._id,
        cloudinaryUrl: modelUrl,
        config: finalConfig,
        status: "published",
      });

      res.status(201).json({ success: true, data: newModel });
    } catch (err) {
      console.error("Publish error:", err); // Log the full error
      res.status(500).json({ message: err.message });
    }
  }
);

export default router;