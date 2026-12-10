import express from 'express';
import {
  submitContactMessage,
  getUserContactMessages,
} from '../controllers/contactController.js';
import { protectMarathon, optionalMarathonAuth } from '../middleware/authMiddleware.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', formSubmissionLimiter, optionalMarathonAuth, submitContactMessage);
router.get('/my-messages', protectMarathon, getUserContactMessages);

export default router;
