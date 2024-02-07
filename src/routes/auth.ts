import { signIn, signup, verifyOTP } from '../controllers/auth';
import { Router } from 'express';

const router = Router();

router.route('/signup').post(signup);
router.route('/signin').post(signIn);
router.route('/verify-otp').post(verifyOTP);

export default router;
