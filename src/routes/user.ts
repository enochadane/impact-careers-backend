import { Router } from 'express';
import { getUserInfo, updateUserInfo } from '../controllers/user';
import { isAuthorized } from '../middlewares/auth';

const router = Router();

router
  .route('/me')
  .get(isAuthorized, getUserInfo)
  .patch(isAuthorized, updateUserInfo);

export default router;
