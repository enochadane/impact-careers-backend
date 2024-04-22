import { Router } from 'express';
import { isAuthorized } from '../middlewares/auth';
import {
  generateResume,
  generateResumeBasedOnJobDescription,
  getPdfByFilePath,
  getResumesByUserId,
  pdfToJSON,
} from '../controllers/resume';
import { getJSONResume, updateJSONResume } from '../controllers/jsonResume';

const router = Router();

router.route('/generate').get(isAuthorized, generateResume);
router
  .route('/generate/:jobId')
  .get(isAuthorized, generateResumeBasedOnJobDescription);
router.route('/all').get(isAuthorized, getResumesByUserId);
router.route('/getpdf/:filepath').get(getPdfByFilePath);
router.route('/parse-json').post(isAuthorized, pdfToJSON);

router
  .route('/json-resume/:resumeId')
  .get(isAuthorized, getJSONResume)
  .patch(isAuthorized, updateJSONResume);

export default router;
