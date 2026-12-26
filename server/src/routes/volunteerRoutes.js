import express from 'express';
import {
  submitVolunteer,
  getVolunteersAdmin,
  updateVolunteerStatus,
  deleteVolunteer,
} from '../controllers/volunteerController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', formSubmissionLimiter, optionalAuth, submitVolunteer);

router.get('/admin/all', protect, requireAdmin, getVolunteersAdmin);
router.patch('/admin/:id/status', protect, requireAdmin, updateVolunteerStatus);
router.delete('/admin/:id', protect, requireAdmin, deleteVolunteer);

export default router;
