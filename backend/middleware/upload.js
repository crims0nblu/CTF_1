import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Storage for local file uploads
const localStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/models'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const allowedExtensions = ['obj', 'stl', 'glb', 'gltf'];
const allowedMimeTypes = [
  'model/stl',
  'model/obj',
  'model/gltf+json',
  'model/gltf-binary',
  'application/octet-stream',
  'application/x-tgif',
];

const fileFilter = (req, file, cb) => {
  const extension = file.originalname.split('.').pop().toLowerCase();
  const allowed = allowedExtensions.includes(extension) && allowedMimeTypes.includes(file.mimetype);

  if (allowed) {
    return cb(null, true);
  }

  cb(new Error('Only OBJ, STL, GLB and GLTF files are allowed'));
};

export const uploadModel = multer({
  storage: localStorage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});
