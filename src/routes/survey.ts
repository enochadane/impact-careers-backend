import { Router } from 'express';
import {
  createGeneralInfo,
  getGeneralInfo,
  updateGeneralInfo,
} from '../controllers/survey/general-info';
import { isAuthorized } from '../middlewares/auth';

const router = Router();

router
  .route('/general-info')
  .post(isAuthorized, createGeneralInfo)
  .get(isAuthorized, getGeneralInfo)
  .patch(isAuthorized, updateGeneralInfo);

export default router;
