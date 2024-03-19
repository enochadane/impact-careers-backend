import { Router } from 'express';
import { postScrapedJobs } from '../controllers/job';

const router = Router();

router.route('/scraped-jobs').post(postScrapedJobs);

export default router;
