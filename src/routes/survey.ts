import { Router } from 'express';

import { isAuthorized } from '../middlewares/auth';

import { getSurvey } from '../controllers/survey/survey';

import {
  createGeneralInfo,
  getGeneralInfo,
  updateGeneralInfo,
} from '../controllers/survey/general-info';

import {
  addSkillsToSurvey,
  getSurveySkills,
} from '../controllers/survey/skill';

import {
  createWorkHistory,
  getWorkHistoryById,
  getWorkHistoryBySurveyId,
  updateWorkHistory,
  deleteWorkHistory,
} from '../controllers/survey/work-history';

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

router
  .route('/work-history')
  .post(isAuthorized, createWorkHistory)
  .get(isAuthorized, getWorkHistoryBySurveyId);
router
  .route('/work-history/:id')
  .get(getWorkHistoryById)
  .patch(updateWorkHistory)
  .delete(deleteWorkHistory);

export default router;
