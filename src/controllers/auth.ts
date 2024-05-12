import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

import {
  refreshTokenSchema,
  signInSchema,
  signupSchema,
  verifyOTPSchema,
} from '../validators/auth';
import {
  generateOTP,
  handleSignUpVerification,
  saveOTPToDatabase,
  verifyOTPByEmail,
} from '../utils/auth';
import { sendOTPByEmail } from '../utils/sendMail';
import {
  getAccessToken,
  getRefreshToken,
  validateRefreshToken,
} from '../services/auth-token';
import { isNil } from 'lodash';

dotenv.config({
  path: process.env.NODE_ENV === 'production' ? '.env' : '.env.local',
});

const prisma = new PrismaClient();

export const signUp = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, companyName, position, email, roleNames } =
      req.body;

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
      companyName,
      position,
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
        companyName,
        position,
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
    await sendOTPByEmail(email, newUser.firstName, otp);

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

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return res.status(400).json({
        message: 'User not found',
      });
    }

    const otp = generateOTP();

    const now = new Date();
    const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

    await saveOTPToDatabase(email, otp, tenMinutesLater);
    await sendOTPByEmail(email, user.firstName, otp);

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
      const accessToken = await getAccessToken({ email });
      const refreshToken = await getRefreshToken({ email });

      res.status(201).json({
        message: 'Account verified successfully',
        accessToken,
        refreshToken,
      });
    } else {
      res.status(401).json({ message: 'Invalid or expired OTP' });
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
      const accessToken = await getAccessToken({ email });
      const refreshToken = await getRefreshToken({ email });

      res.status(200).json({
        message: 'User signed in successfully',
        accessToken,
        refreshToken,
      });
    } else {
      res.status(401).json({ message: 'Invalid or expired OTP' });
    }
  } catch (error) {
    console.error('Error in verifyOTP controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { error } = refreshTokenSchema.validate(req.body);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const refreshToken = req.body.refreshToken;
    const userEmail = await validateRefreshToken(refreshToken);

    if (isNil(userEmail)) {
      return res.status(400).json({
        message: 'Refresh token is invalid or expired, Please signin again!',
      });
    }

    const payload = {
      email: userEmail,
    };
    const accessToken = await getAccessToken(payload);

    res
      .status(200)
      .json({ message: 'Token refreshed successfully', accessToken });
  } catch (error) {
    console.error('Error in refreshToken controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
