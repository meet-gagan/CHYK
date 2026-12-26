import express from 'express';
import {
  getPublicServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/communityServiceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPublicServices);
router.get('/:id', getServiceById);

router.post('/', protect, createService);
router.put('/:id', protect, updateService);
router.delete('/:id', protect, deleteService);

export default router;
