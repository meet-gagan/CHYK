import express from 'express';
import {
  submitContactMessage,
  getContactMessagesAdmin,
  getUserContactMessages,
  updateContactStatus,
  deleteContactMessage,
} from '../controllers/contactController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { requireAdminOrPermission } from '../middleware/adminMiddleware.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', formSubmissionLimiter, optionalAuth, submitContactMessage);
router.get('/my-messages', protect, getUserContactMessages);
router.get('/admin/all', protect, requireAdminOrPermission('lets_connect'), getContactMessagesAdmin);
router.patch('/admin/:id/status', protect, requireAdminOrPermission('lets_connect'), updateContactStatus);
router.delete('/admin/:id', protect, requireAdminOrPermission('lets_connect'), deleteContactMessage);

export default router;

