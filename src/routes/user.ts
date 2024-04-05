import { Router } from 'express';
import { getUserInfo } from '../controllers/user';
import { isAuthorized } from '../middlewares/auth';

const router = Router();

router.route('/me').get(isAuthorized, getUserInfo);

export default router;
