import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  postScrapedJobs,
  updateJob,
} from '../controllers/job';
import { toggleSavedJob, getSavedJobsByUserId } from '../controllers/saved-job';
import { getRecommendedJobsByUserId } from '../controllers/recommended-job';
import { isAuthorized } from '../middlewares/auth';

const router = Router();

router.route('/saved').get(isAuthorized, getSavedJobsByUserId);
router.route('/saved/:id').post(isAuthorized, toggleSavedJob);

router.route('/recommended').get(isAuthorized, getRecommendedJobsByUserId);

router.route('/').post(createJob).get(getAllJobs);
router.route('/scraped-jobs').post(postScrapedJobs);
router.route('/:id').get(getJobById).patch(updateJob).delete(deleteJob);

export default router;
