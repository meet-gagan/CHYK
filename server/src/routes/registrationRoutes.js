import express from 'express';
import {
  submitIndividualRegistration,
  submitGroupRegistration,
  submitSchoolCollegeRegistration,
  submitBulkRegistration,
  parseSpreadsheetFile,
  getInstitutions,
  getUserRegistrations,
  getRegistrationById,
  getRegistrations,
  updateRegistration,
  deleteRegistration,
  getRegistrationSummary,
  getRegistrationCounts,
  verifyPass,
} from '../controllers/registrationController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { requireAdminOrPermission } from '../middleware/adminMiddleware.js';
import { uploadSpreadsheet } from '../middleware/uploadMiddleware.js';
import { registrationLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/individual', registrationLimiter, protect, submitIndividualRegistration);
router.post('/group', registrationLimiter, protect, submitGroupRegistration);
router.post('/form', registrationLimiter, protect, submitIndividualRegistration);
router.post('/school-college', registrationLimiter, protect, uploadSpreadsheet, submitSchoolCollegeRegistration);
router.post('/bulk', registrationLimiter, protect, uploadSpreadsheet, submitBulkRegistration);
router.post('/parse-file', optionalAuth, uploadSpreadsheet, parseSpreadsheetFile);

router.get('/verify-pass/:passId', verifyPass);
router.get('/pass/:passId/verify', verifyPass);

router.get('/institutions', getInstitutions);
router.get('/summary', getRegistrationSummary);
router.get('/counts', getRegistrationCounts);

router.get('/my-registrations', protect, getUserRegistrations);

router.get('/', protect, requireAdminOrPermission('registrations'), getRegistrations);

router.get('/details/:id', protect, getRegistrationById);
router.get('/:registrationId', protect, getRegistrationById);

router.put('/:registrationId', protect, requireAdminOrPermission('registrations'), updateRegistration);
router.delete('/:registrationId', protect, requireAdminOrPermission('registrations'), deleteRegistration);

export default router;
