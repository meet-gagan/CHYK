import express from 'express';
import {
  createThought,
  getApprovedThoughts,
  getApprovedThoughtById,
  getAdminThoughts,
  getAdminThoughtStats,
  createAdminThought,
  updateAdminThought,
  approveThought,
  rejectThought,
} from '../controllers/thoughtController.js';
import { protect, protectMarathon } from '../middleware/authMiddleware.js';
import { requireAdminOrPermission } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/', getApprovedThoughts);
router.get('/:id', getApprovedThoughtById);

router.post('/', protectMarathon, createThought);

router.get('/admin/list', protect, requireAdminOrPermission('story_board'), getAdminThoughts);
router.get('/admin/stats', protect, requireAdminOrPermission('story_board'), getAdminThoughtStats);
router.post('/admin', protect, requireAdminOrPermission('story_board'), createAdminThought);
router.put('/admin/:id', protect, requireAdminOrPermission('story_board'), updateAdminThought);
router.patch('/admin/:id/approve', protect, requireAdminOrPermission('story_board'), approveThought);
router.delete('/admin/:id', protect, requireAdminOrPermission('story_board'), rejectThought);

export default router;
