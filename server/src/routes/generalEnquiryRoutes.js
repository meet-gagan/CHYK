import express from 'express';
import {
  submitGeneralEnquiry,
  getGeneralEnquiriesAdmin,
  updateGeneralEnquiryStatus,
  deleteGeneralEnquiry,
} from '../controllers/generalEnquiryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', formSubmissionLimiter, submitGeneralEnquiry);

router.get('/', protect, requireAdmin, getGeneralEnquiriesAdmin);
router.get('/admin/all', protect, requireAdmin, getGeneralEnquiriesAdmin);

router.patch('/:id/status', protect, requireAdmin, updateGeneralEnquiryStatus);
router.delete('/:id', protect, requireAdmin, deleteGeneralEnquiry);

export default router;
