import express from 'express';
import {
  getSiteSettings,
  updateSiteSettings,
  toggleSiteSettings,
} from '../controllers/siteSettingsController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSiteSettings);
router.get('/status', getSiteSettings);

router.put('/', optionalAuth, updateSiteSettings);
router.post('/', optionalAuth, updateSiteSettings);

router.get('/toggle', optionalAuth, toggleSiteSettings);
router.post('/toggle', optionalAuth, toggleSiteSettings);

export default router;
