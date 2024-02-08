import {
  signIn,
  signUp,
  verifySignUpOTP,
  verifySignInOTP,
} from '../controllers/auth';
import { Router } from 'express';

const router = Router();

router.route('/signup').post(signUp);
router.route('/signin').post(signIn);
router.route('/signup/verify-otp').post(verifySignUpOTP);
router.route('/signin/verify-otp').post(verifySignInOTP);

export default router;
