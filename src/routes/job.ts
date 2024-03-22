import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  postScrapedJobs,
  updateJob,
} from '../controllers/job';

const router = Router();

router.route('/scraped-jobs').post(postScrapedJobs);

router.route('/').post(createJob).get(getAllJobs);

router.route('/:id').get(getJobById).patch(updateJob).delete(deleteJob);

export default router;
