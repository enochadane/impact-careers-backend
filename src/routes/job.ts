import { Router } from 'express';
import { getAllJobs, getJobById, postScrapedJobs } from '../controllers/job';

const router = Router();

router.route('/scraped-jobs').post(postScrapedJobs);
router.route('/').get(getAllJobs);
router.route('/:id').get(getJobById);

export default router;
