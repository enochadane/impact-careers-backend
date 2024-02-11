import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { OAuth2Client } from 'google-auth-library';
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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

export const continueWithLinkedIn = async (req: Request, res: Response) => {
  try {
    const { linkedinAccessToken } = req.body;

    const linkedinUserData = await validateLinkedInToken(linkedinAccessToken);

    if (!linkedinUserData) {
      return res.status(401).json({ message: 'Invalid LinkedIn access token' });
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
        },
      });

      const accessToken = generateJWTToken(user.email);
      res.status(201).json({ accessToken });
    }
  } catch (error) {
    console.error('Error during LinkedIn Sign-In:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const validateLinkedInToken = async (accessToken) => {
  try {
    console.log(accessToken);
    const linkedinUserData = {
      email: 'example@example.com',
      firstName: 'John',
      lastName: 'Doe',
    };

    return linkedinUserData;
  } catch (error) {
    console.error('Error validating LinkedIn token:', error);
    return null;
  }
};

export const continueWithFacebook = async (req: Request, res: Response) => {
  try {
    const { facebookAccessToken } = req.body;

    const facebookUserData = await validateFacebookToken(facebookAccessToken);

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

const validateFacebookToken = async (accessToken) => {
  try {
    console.log(accessToken);
    const facebookUserData = {
      email: 'example@example.com',
      firstName: 'John',
      lastName: 'Doe',
    };

    return facebookUserData;
  } catch (error) {
    console.error('Error validating Facebook token:', error);
    return null;
  }
};
