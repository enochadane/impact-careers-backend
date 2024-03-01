import nodemailer from 'nodemailer';
import { signInUpEmailTemplate } from './emailTemplate';

export const sendOTPByEmail = async (
  email: string,
  firstName: string,
  otp: string,
): Promise<void> => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.SENDER,
      pass: process.env.APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: {
      name: 'Impact Careers',
      address: process.env.SENDER,
    },
    to: email,
    subject: 'Your OTP from Impact Careers',
    html: signInUpEmailTemplate(otp, firstName),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('OTP sent successfully to:', email);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw error;
  }
};
