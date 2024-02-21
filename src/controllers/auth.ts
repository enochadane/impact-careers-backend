import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;

const REDIRECT_URI = 'http://localhost:3000/auth/facebook/callback';

import {
  signInSchema,
  signupSchema,
  verifyOTPSchema,
} from '../validators/auth';
import {
  generateJWTToken,
  generateOTP,
  handleSignUpVerification,
  saveOTPToDatabase,
  verifyOTPByEmail,
} from '../utils/auth';
import { sendOTPByEmail } from '../utils/sendMail';

const prisma = new PrismaClient();

export const signUp = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, roleNames } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    if (existingUser != null) {
      return res.status(422).json({
        message: 'User with this email already exists!',
      });
    }

    const { error } = signupSchema.validate({
      firstName,
      lastName,
      email,
      roleNames,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const roles = await prisma.role.findMany({
      where: {
        name: { in: roleNames },
      },
    });

    const newUser = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        roles: {
          connect: roles.map((role) => ({ id: role.id })),
        },
      },
    });

    await prisma.survey.create({
      data: {
        userId: newUser.id,
      },
    });

    const otp = generateOTP();

    const now = new Date();
    const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

    await saveOTPToDatabase(email, otp, tenMinutesLater);
    await sendOTPByEmail(email, otp);

    res
      .status(201)
      .json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.error('Error in signup controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const signIn = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const { error } = signInSchema.validate({
      email,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const otp = generateOTP();

    const now = new Date();
    const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

    await saveOTPToDatabase(email, otp, tenMinutesLater);
    await sendOTPByEmail(email, otp);

    res.status(200).json({ message: 'OTP sent to email successfully' });
  } catch (error) {
    console.error('Error in signIn controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const verifySignUpOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const { error } = verifyOTPSchema.validate({
      email,
      otp,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const isOTPValid = await verifyOTPByEmail(email, otp);

    if (isOTPValid) {
      handleSignUpVerification(email);
      res.status(200).json({ message: 'Account verified successfully.' });
    } else {
      res.status(401).json({ message: 'Invalid OTP' });
    }
  } catch (error) {
    console.error('Error in verifyOTP controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const verifySignInOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const { error } = verifyOTPSchema.validate({
      email,
      otp,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const isOTPValid = await verifyOTPByEmail(email, otp);

    if (isOTPValid) {
      const token = generateJWTToken(email);

      res.status(200).json({ token });
    } else {
      res.status(401).json({ message: 'Invalid OTP' });
    }
  } catch (error) {
    console.error('Error in verifyOTP controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const continueWithGoogle = async (req: Request, res: Response) => {
  try {
    const token = req.body.token;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const firstName = payload.name;
    const lastName = payload.family_name;

    let user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const accessToken = generateJWTToken(user.email);
      res.status(200).json({ accessToken });
    } else {
      user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          verified: true,
        },
      });

      const accessToken = generateJWTToken(user.email);
      res.status(201).json({ accessToken });
    }
  } catch (error) {
    console.error('Error during Google Sign-In:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const initiateLinkedinLogin = async (req: Request, res: Response) => {
  const url = `https://www.linkedin.com/oauth/v2/authorization?client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=r_liteprofile`;
  res.redirect(url);
};

export const continueWithLinkedIn = async (req: Request, res: Response) => {
  const { code } = req.query;

  try {
    const tokenResponse = await axios.post(
      'https://www.linkedin.com/oauth/v2/accessToken',
      {
        grant_type: 'authorization_code',
        code,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
      },
    );

    const accessToken = tokenResponse.data.access_token;

    const userInfoResponse = await axios.get('https://api.linkedin.com/v2/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const linkedinUserData = userInfoResponse.data;
    if (!linkedinUserData) {
      return res.status(401).json({ message: 'Invalid Facebook access token' });
    }

    let user = await prisma.user.findUnique({
      where: { email: linkedinUserData.email },
    });

    if (user) {
      const accessToken = generateJWTToken(user.email);
      res.status(200).json({ accessToken });
    } else {
      user = await prisma.user.create({
        data: {
          email: linkedinUserData.email,
          firstName: linkedinUserData.firstName,
          lastName: linkedinUserData.lastName,
          verified: true,
        },
      });

      const accessToken = generateJWTToken(user.email);
      res.status(201).json({ accessToken });
    }

    res.send('Successfully logged in with LinkedIn!');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error logging in with LinkedIn');
  }
};

export const initiateFacebookLogin = async (req: Request, res: Response) => {
  const url = `https://www.facebook.com/v13.0/dialog/oauth?client_id=${FACEBOOK_APP_ID}&redirect_uri=${REDIRECT_URI}&scope=email`;
  res.redirect(url);
};

export const continueWithFacebook = async (req: Request, res: Response) => {
  const { code } = req.query;

  try {
    const { data } = await axios.get(
      `https://graph.facebook.com/v16.0/oauth/access_token?client_id=${FACEBOOK_APP_ID}&client_secret=${FACEBOOK_APP_SECRET}&code=${code}&redirect_uri=${REDIRECT_URI}`,
    );

    const { access_token } = data;

    const { data: facebookUserData } = await axios.get(
      `https://graph.facebook.com/v16.0/me?fields=name,email&access_token=${access_token}`,
    );

    if (!facebookUserData) {
      return res.status(401).json({ message: 'Invalid Facebook access token' });
    }

    let user = await prisma.user.findUnique({
      where: { email: facebookUserData.email },
    });

    if (user) {
      const accessToken = generateJWTToken(user.email);
      res.status(200).json({ accessToken });
    } else {
      user = await prisma.user.create({
        data: {
          email: facebookUserData.email,
          firstName: facebookUserData.firstName,
          lastName: facebookUserData.lastName,
          verified: true,
        },
      });

      const accessToken = generateJWTToken(user.email);
      res.status(201).json({ accessToken });
    }
  } catch (error) {
    console.error('Error during Facebook Sign-In:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
