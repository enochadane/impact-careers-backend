import { signup } from '../controllers/auth';
import { Router } from 'express';

const router = Router();

router.route('/signup').post(signup);

export default router;
