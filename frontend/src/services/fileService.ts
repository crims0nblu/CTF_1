import { api } from "./api";

export const uploadModel = async (
  file: File,
  metadata?: Record<string, unknown>
): Promise<unknown> => {
  const formData = new FormData();
  formData.append("file", file);

  if (metadata) {
    formData.append("metadata", JSON.stringify(metadata));
  }

  const response = await api.post("/files/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const fileService = {
  // Upload 3D model file
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/files/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.file;
  },

  // Get user's files/designs
  getMyFiles: async () => {
    const response = await api.get("/files/me");
    return response.data.designs;
  },

  // Get file by ID
  getFileById: async (fileId: string) => {
    const response = await api.get(`/files/${fileId}`);
    return response.data;
  },

  // Delete file
  deleteFile: async (fileId: string) => {
    await api.delete(`/files/${fileId}`);
  },

  // Upload a texture image to Cloudinary; returns { textureUrl, publicId }
  uploadTexture: async (file: File): Promise<{ textureUrl: string; publicId: string }> => {
    const formData = new FormData();
    formData.append("texture", file);
    const response = await api.post("/files/upload-texture", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};

export default fileService;
