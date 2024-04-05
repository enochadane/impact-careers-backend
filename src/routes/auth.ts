import { Router } from 'express';
import {
  signIn,
  signUp,
  verifySignUpOTP,
  verifySignInOTP,
  refreshToken,
} from '../controllers/auth';
import {
  initiateGoogleLogin,
  continueWithGoogle,
  continueWithLinkedIn,
  continueWithFacebook,
  initiateFacebookLogin,
  initiateLinkedinLogin,
} from '../controllers/oauth';

const router = Router();

router.route('/signup').post(signUp);
router.route('/signin').post(signIn);

router.route('/signup/verify-otp').post(verifySignUpOTP);
router.route('/signin/verify-otp').post(verifySignInOTP);
router.route('/token/refresh').patch(refreshToken);

router.route('/google').post(initiateGoogleLogin);
router.route('/google/callback').get(continueWithGoogle);

router.route('/linkedin').get(initiateLinkedinLogin);
router.route('/linkedin/callback').get(continueWithLinkedIn);

router.route('/facebook').get(initiateFacebookLogin);
router.route('/facebook/callback').get(continueWithFacebook);

export default router;
