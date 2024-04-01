import { Router } from 'express';
import { isAuthorized } from '../middlewares/auth';
import { generateEnhancedResume } from '../controllers/enhance-resume';

const router = Router();

router.route('/enhance').post(isAuthorized, generateEnhancedResume);

export default router;
