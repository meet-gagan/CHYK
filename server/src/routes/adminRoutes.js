import express from 'express';
import {
  getDashboardStats,
  getAdminRegistrations,
  getBulkBatches,
  getBatchStudents,
  downloadBatchSpreadsheet,
  deleteBulkBatch,
  retrySheetsSync,
  getIndividualRegistrationSummary,
  getAdminRegistrationById,
  updateAdminRegistration,
  deleteAdminRegistration,
  getAdminUsers,
  getAdminUserById,
  updateUserRole,
  deleteAdminUser,
  bulkDeleteAdminUsers,
  getAdminProfile,
  updateAdminProfile,
  bulkDeleteAdminRegistrations,
} from '../controllers/adminController.js';
import {
  getAdminThoughts,
  getAdminThoughtStats,
  createAdminThought,
  updateAdminThought,
  approveThought,
  rejectThought,
} from '../controllers/thoughtController.js';
import {
  listSubAdmins,
  createSubAdmin,
  updateSubAdmin,
  toggleSubAdminStatus,
  deleteSubAdmin,
} from '../controllers/subAdminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin, requireAdminOrPermission } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard-stats', requireAdmin, getDashboardStats);

router.get('/users', requireAdmin, getAdminUsers);
router.post('/users/bulk-delete', requireAdmin, bulkDeleteAdminUsers);
router.get('/users/:id', requireAdmin, getAdminUserById);
router.patch('/users/:id/role', requireAdmin, updateUserRole);
router.delete('/users/:id', requireAdmin, deleteAdminUser);

router.get('/profile', requireAdmin, getAdminProfile);
router.put('/profile', requireAdmin, updateAdminProfile);

router.get('/subadmins', requireAdmin, listSubAdmins);
router.post('/subadmins', requireAdmin, createSubAdmin);
router.put('/subadmins/:id', requireAdmin, updateSubAdmin);
router.patch('/subadmins/:id/toggle', requireAdmin, toggleSubAdminStatus);
router.delete('/subadmins/:id', requireAdmin, deleteSubAdmin);

router.get('/registrations', requireAdminOrPermission('registrations'), getAdminRegistrations);
router.post('/registrations/bulk-delete', requireAdminOrPermission('registrations'), bulkDeleteAdminRegistrations);
router.get('/registrations/summary', requireAdminOrPermission('registrations'), getIndividualRegistrationSummary);
router.get('/registrations/individual/summary', requireAdminOrPermission('registrations'), getIndividualRegistrationSummary);
router.get('/registrations/:id', requireAdminOrPermission('registrations'), getAdminRegistrationById);
router.put('/registrations/:id', requireAdminOrPermission('registrations'), updateAdminRegistration);
router.delete('/registrations/:id', requireAdminOrPermission('registrations'), deleteAdminRegistration);

router.get('/batches', requireAdminOrPermission('registrations'), getBulkBatches);
router.get('/batches/:batchId/students', requireAdminOrPermission('registrations'), getBatchStudents);
router.get('/batches/:batchId/download', requireAdminOrPermission('registrations'), downloadBatchSpreadsheet);
router.delete('/batches/:batchId', requireAdminOrPermission('registrations'), deleteBulkBatch);

router.post('/registrations/:id/sync-sheets', requireAdminOrPermission('registrations'), retrySheetsSync);

router.get('/thoughts', requireAdminOrPermission('story_board'), getAdminThoughts);
router.get('/thoughts/stats', requireAdminOrPermission('story_board'), getAdminThoughtStats);
router.post('/thoughts', requireAdminOrPermission('story_board'), createAdminThought);
router.put('/thoughts/:id', requireAdminOrPermission('story_board'), updateAdminThought);
router.patch('/thoughts/:id/approve', requireAdminOrPermission('story_board'), approveThought);
router.delete('/thoughts/:id', requireAdminOrPermission('story_board'), rejectThought);

export default router;
