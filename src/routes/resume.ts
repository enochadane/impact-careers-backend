import { Router } from 'express';
import { isAuthorized } from '../middlewares/auth';
import {
  generateResume,
  getPdfByFilePath,
  getResumesByUserId,
} from '../controllers/resume';

const router = Router();

router.route('/generate').get(isAuthorized, generateResume);
router.route('/all').get(isAuthorized, getResumesByUserId);
router.route('/getpdf/:filepath').get(getPdfByFilePath);

export default router;
