import express from 'express';
import {
  signupMarathonUser,
  signinMarathonUser,
  logoutMarathonUser,
  getMarathonMe,
  updateMarathonProfile,
  changeMarathonPassword,
} from '../controllers/marathonAuthController.js';
import {
  protectMarathon,
  optionalMarathonAuth,
} from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

const maxAuthRequests = Number(process.env.MARATHON_AUTH_RATE_LIMIT || 30);

const marathonAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: Number.isFinite(maxAuthRequests) && maxAuthRequests > 0 ? maxAuthRequests : 30,
  message: 'Too many authentication attempts from this network. Please wait a few minutes and try again.',
});

router.post('/signup', marathonAuthLimiter, signupMarathonUser);
router.post('/signin', marathonAuthLimiter, signinMarathonUser);
router.post('/login', marathonAuthLimiter, signinMarathonUser);
router.post('/logout', optionalMarathonAuth, logoutMarathonUser);
router.get('/me', protectMarathon, getMarathonMe);
router.put('/profile', protectMarathon, updateMarathonProfile);
router.put('/change-password', protectMarathon, changeMarathonPassword);

export default router;
