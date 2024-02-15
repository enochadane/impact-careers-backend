import {
  signIn,
  signUp,
  verifySignUpOTP,
  verifySignInOTP,
  continueWithGoogle,
  continueWithLinkedIn,
  continueWithFacebook,
  initiateFacebookLogin,
  initiateLinkedinLogin,
} from '../controllers/auth';
import { Router } from 'express';

const router = Router();

router.route('/signup').post(signUp);
router.route('/signin').post(signIn);

router.route('/signup/verify-otp').post(verifySignUpOTP);
router.route('/signin/verify-otp').post(verifySignInOTP);

router.route('/google').post(continueWithGoogle);

router.route('/linkedin').get(initiateLinkedinLogin);
router.route('/linkedin/callback').get(continueWithLinkedIn);

router.route('/facebook').get(initiateFacebookLogin);
router.route('/facebook/callback').get(continueWithFacebook);

export default router;
