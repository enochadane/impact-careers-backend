import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generateJWTToken = (email: string): string => {
  const token = jwt.sign({ email }, process.env.JWT_SECRET_KEY);

  return token;
};

export const generateOTP = (): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

export const saveOTPToDatabase = async (
  email: string,
  otp: string,
  expiresAt: Date,
): Promise<void> => {
  await prisma.otp.create({
    data: {
      email,
      otp,
      expiresAt,
    },
  });
};

export const verifyOTPByEmail = async (
  email: string,
  enteredOTP: string,
): Promise<boolean> => {
  try {
    const otpRecord = await prisma.otp.findFirst({
      where: {
        email,
        otp: enteredOTP,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    return !!otpRecord;
  } catch (error) {
    console.error('Error verifying OTP by email:', error);
    throw error;
  }
};

export const handleSignUpVerification = async (
  email: string,
): Promise<void> => {
  try {
    await prisma.user.update({
      where: {
        email: email,
      },
      data: {
        verified: true,
      },
    });
  } catch (error) {
    console.error('Error handling sign-up verification:', error);
    throw error;
  }
};
