import {
  signIn,
  signUp,
  verifySignUpOTP,
  verifySignInOTP,
  continueWithGoogle,
  continueWithLinkedIn,
  continueWithFacebook,
} from '../controllers/auth';
import { Router } from 'express';

const router = Router();

router.route('/signup').post(signUp);
router.route('/signin').post(signIn);
router.route('/signup/verify-otp').post(verifySignUpOTP);
router.route('/signin/verify-otp').post(verifySignInOTP);
router.route('/google').post(continueWithGoogle);
router.route('/linkedin').post(continueWithLinkedIn);
router.route('/facebook').post(continueWithFacebook);

export default router;
