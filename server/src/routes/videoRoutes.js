import express from 'express';
import {
  getVideos,
  createVideo,
  updateVideo,
  deleteVideo,
} from '../controllers/videoController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/', getVideos);

router.post('/', protect, requireAdmin, createVideo);
router.put('/:id', protect, requireAdmin, updateVideo);
router.delete('/:id', protect, requireAdmin, deleteVideo);

export default router;

