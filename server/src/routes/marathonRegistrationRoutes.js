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
  getRegistrationSummary,
  getRegistrationCounts,
  verifyPass,
} from '../controllers/registrationController.js';
import { protectMarathon, optionalMarathonAuth } from '../middleware/authMiddleware.js';
import { uploadSpreadsheet } from '../middleware/uploadMiddleware.js';
import { registrationLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/individual', registrationLimiter, protectMarathon, submitIndividualRegistration);
router.post('/group', registrationLimiter, protectMarathon, submitGroupRegistration);
router.post('/form', registrationLimiter, protectMarathon, submitIndividualRegistration);
router.post('/school-college', registrationLimiter, protectMarathon, uploadSpreadsheet, submitSchoolCollegeRegistration);
router.post('/bulk', registrationLimiter, protectMarathon, uploadSpreadsheet, submitBulkRegistration);
router.post('/parse-file', optionalMarathonAuth, uploadSpreadsheet, parseSpreadsheetFile);

router.get('/verify-pass/:passId', verifyPass);
router.get('/pass/:passId/verify', verifyPass);
router.get('/institutions', getInstitutions);
router.get('/summary', getRegistrationSummary);
router.get('/counts', getRegistrationCounts);

router.get('/my-registrations', protectMarathon, getUserRegistrations);
router.get('/details/:id', protectMarathon, getRegistrationById);
router.get('/:registrationId', protectMarathon, getRegistrationById);

export default router;
