import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

import { signInSchema, signupSchema } from '../validators/auth';
import { generateJWTToken, generateOTP, verifyOTPByEmail } from '../utils/auth';
import { sendOTPByEmail } from '../utils/sendMail';

const prisma = new PrismaClient();

export const signup = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, password, roleId } = req.body;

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
      password,
      roleId,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        id: uuidv4(),
        firstName,
        lastName,
        email,
        password: hashedPassword,
        roleId,
      },
    });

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
    await sendOTPByEmail(email, otp);

    res.status(200).json({ message: 'OTP sent to email successfully' });
  } catch (error) {
    console.error('Error in signIn controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const { error } = signInSchema.validate({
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
