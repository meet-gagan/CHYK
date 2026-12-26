import express from 'express';
import {
  submitSevaBooking,
  getSevaBookingByRefId,
  getMySevaBookings,
  getMySevaBookingPass,
  getSevaBookingsAdmin,
  updateSevaBookingStatus,
  deleteSevaBooking,
  bulkDeleteSevaBookings,
} from '../controllers/sevaBookingController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { requireAdminOrPermission } from '../middleware/adminMiddleware.js';
import { formSubmissionLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', formSubmissionLimiter, optionalAuth, submitSevaBooking);

router.get('/verify/:refId', getSevaBookingByRefId);

router.get('/my-bookings', protect, getMySevaBookings);
router.get('/my-bookings/:id/pass', protect, getMySevaBookingPass);

router.get('/admin/all', protect, requireAdminOrPermission('bookings'), getSevaBookingsAdmin);
router.post('/admin/bulk-delete', protect, requireAdminOrPermission('bookings'), bulkDeleteSevaBookings);
router.patch('/admin/:id/status', protect, requireAdminOrPermission('bookings'), updateSevaBookingStatus);
router.delete('/admin/:id', protect, requireAdminOrPermission('bookings'), deleteSevaBooking);

export default router;
