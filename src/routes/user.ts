import { Router } from 'express';
import { getUserInfo } from '../controllers/user';
import { isAuthorized } from '../middlewares/auth';
import {
  deleteSavedJob,
  getSavedJobsForUser,
  saveJobForUser,
} from '../controllers/saved-jobs';

const router = Router();

router.route('/me').get(isAuthorized, getUserInfo);

router.route('/saved-jobs/:jobId').post(isAuthorized, saveJobForUser);
router.route('/saved-jobs').get(isAuthorized, getSavedJobsForUser);
router.route('/saved-jobs/:id').delete(isAuthorized, deleteSavedJob);

export default router;
