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
  getWorkHistoriesBySurveyId,
  updateWorkHistory,
  deleteWorkHistory,
} from '../controllers/survey/work-history';
import {
  createCertification,
  deleteCertification,
  getCertificationById,
  getCertificationsBySurveyId,
  updateCertification,
} from '../controllers/survey/certification';
import {
  createEducation,
  deleteEducation,
  getEducationById,
  getEducationsBySurveyId,
  updateEducation,
} from '../controllers/survey/education';
import {
  createIdealJob,
  getIdealJob,
  updateIdealJob,
} from '../controllers/survey/ideal-job';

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
  .get(isAuthorized, getWorkHistoriesBySurveyId);

router
  .route('/work-history/:id')
  .get(isAuthorized, getWorkHistoryById)
  .patch(isAuthorized, updateWorkHistory)
  .delete(isAuthorized, deleteWorkHistory);

router
  .route('/certifications')
  .post(isAuthorized, createCertification)
  .get(isAuthorized, getCertificationsBySurveyId);

router
  .route('/certifications/:id')
  .get(isAuthorized, getCertificationById)
  .patch(isAuthorized, updateCertification)
  .delete(isAuthorized, deleteCertification);

router
  .route('/educations')
  .post(isAuthorized, createEducation)
  .get(isAuthorized, getEducationsBySurveyId);

router
  .route('/educations/:id')
  .get(isAuthorized, getEducationById)
  .patch(isAuthorized, updateEducation)
  .delete(isAuthorized, deleteEducation);

router
  .route('/ideal-job')
  .post(isAuthorized, createIdealJob)
  .get(isAuthorized, getIdealJob)
  .patch(isAuthorized, updateIdealJob);

export default router;
