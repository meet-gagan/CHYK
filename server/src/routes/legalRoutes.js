import express from 'express';
import {
  getLegalDoc,
  updateLegalDoc,
  resetLegalDoc,
  getAllLegalDocs,
} from '../controllers/legalController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/all', protect, requireAdmin, getAllLegalDocs);

router.get('/:website/:type', getLegalDoc);

router.put('/:website/:type', protect, requireAdmin, updateLegalDoc);

router.post('/:website/:type/reset', protect, requireAdmin, resetLegalDoc);

export default router;
