// backend/routes/projects.js
import express from 'express';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import ProjectModel from '../models/Project.js'; // Renamed to ProjectModel to avoid conflict
import {
  getMyProjects,
  getPublicProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  toggleLike,
  toggleSave,
  publishProject,
  unpublishProject,
  forkProject,
} from '../controllers/projectController.js';

const router = express.Router();

// Public routes
router.get('/public', getPublicProjects);

// Authenticated routes
router.get('/my-projects', protect, async (req, res) => {
  try {
    const projects = await ProjectModel.find({ owner: req.user._id })
      .sort({ updatedAt: -1 });

    res.json({ success: true, data: projects });
  } catch (err) {
    console.error('Error fetching projects:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Single project route (optional auth)
router.get('/:id', optionalAuth, getProjectById);

// CRUD routes
router.post('/', protect, createProject);
router.patch('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/publish', protect, publishProject);
router.post('/:id/unpublish', protect, unpublishProject);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/save', protect, toggleSave);
router.post('/:id/fork', protect, forkProject);

export default router;