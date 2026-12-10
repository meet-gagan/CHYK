import express from 'express';
import {
  getMarathonUserRegistrations,
  getMarathonUserActivities,
  getMarathonUserConnections,
} from '../controllers/marathonUserController.js';
import { protectMarathon } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectMarathon);

router.get('/registrations', getMarathonUserRegistrations);
router.get('/activities', getMarathonUserActivities);
router.get('/connections', getMarathonUserConnections);

export default router;
