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
import { isAuthorized, isEmployer } from '../middlewares/auth';

const router = Router();

router.use((req, res, next) => {
  if (req.path === '/scraped-jobs') {
    return next();
  }
  isAuthorized(req, res, next);
});

router.route('/saved').get(getSavedJobsByUserId);
router.route('/saved/:id').post(toggleSavedJob);

router.route('/recommended').get(getRecommendedJobsByUserId);

router.route('/').post(isEmployer, createJob).get(getAllJobs);
router.route('/scraped-jobs').post(postScrapedJobs);
router
  .route('/:id')
  .get(getJobById)
  .patch(isEmployer, updateJob)
  .delete(isEmployer, deleteJob);

export default router;
