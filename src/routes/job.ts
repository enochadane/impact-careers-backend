import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  postScrapedJobs,
  updateJob,
} from '../controllers/job';
import {
  deleteSavedJob,
  getSavedJobsForUser,
  saveJobForUser,
} from '../controllers/saved-job';
import { isAuthorized } from '../middlewares/auth';
import { getRecommendedJobsByUserId } from '../controllers/recommended-job';

const router = Router();

router.route('/saved').get(isAuthorized, getSavedJobsForUser);
router
  .route('/saved/:id')
  .post(isAuthorized, saveJobForUser)
  .delete(isAuthorized, deleteSavedJob);

router.route('/recommended').get(isAuthorized, getRecommendedJobsByUserId);

router.route('/').post(createJob).get(getAllJobs);
router.route('/scraped-jobs').post(postScrapedJobs);
router.route('/:id').get(getJobById).patch(updateJob).delete(deleteJob);

export default router;
