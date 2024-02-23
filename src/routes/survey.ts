import { Router } from 'express';
import {
  createGeneralInfo,
  getGeneralInfo,
  updateGeneralInfo,
} from '../controllers/survey/general-info';
import { isAuthorized } from '../middlewares/auth';
import {
  addSkillsToSurvey,
  getSurveySkills,
} from '../controllers/survey/skill';
import { getSurvey } from '../controllers/survey/survey';

const router = Router();

router.route('/').get(isAuthorized, getSurvey);

router
  .route('/general-info')
  .post(isAuthorized, createGeneralInfo)
  .get(isAuthorized, getGeneralInfo)
  .patch(isAuthorized, updateGeneralInfo);

router
  .route('/skills')
  .get(isAuthorized, getSurveySkills)
  .patch(isAuthorized, addSkillsToSurvey);

export default router;
