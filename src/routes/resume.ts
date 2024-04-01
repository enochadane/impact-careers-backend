import { Router } from 'express';
import { isAuthorized } from '../middlewares/auth';
import {
  generateEnhancedResume,
  getResumesByUserId,
} from '../controllers/resume';

const router = Router();

router.route('/enhance').post(isAuthorized, generateEnhancedResume);
router.route('/all').get(isAuthorized, getResumesByUserId);

export default router;
