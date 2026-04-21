import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addComment,
  toggleLike,
  toggleSave,
  sharePost,
  getUserPosts,
} from '../controllers/postController.js';

const router = express.Router();

// Public
router.get('/',             getAllPosts);
router.get('/user/:userId', getUserPosts);
router.get('/:id',          getPostById);

// Protected
router.post('/',             protect, createPost);
router.put('/:id',           protect, updatePost);
router.delete('/:id',        protect, deletePost);
router.post('/:id/comment',  protect, addComment);
router.post('/:id/like',     protect, toggleLike);
router.post('/:id/save',     protect, toggleSave);
router.post('/:id/share',    protect, sharePost);

export default router;