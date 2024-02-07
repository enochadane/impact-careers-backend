import jwt from 'jsonwebtoken';

export const generateJWTToken = (email: string): string => {
  const token = jwt.sign({ email }, process.env.JWT_SECRET_KEY);

  return token;
};

export const generateOTP = (): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

export const verifyOTPByEmail = async (
  email: string,
  enteredOTP: string,
): Promise<boolean> => {
  try {
    let storedOTP;
    let storedEmail;

    const isOTPValid = enteredOTP === storedOTP && email === storedEmail;

    return isOTPValid;
  } catch (error) {
    console.error('Error verifying OTP by email:', error);
    throw error;
  }
};
