import nodemailer from 'nodemailer';

export const sendOTPByEmail = async (
  email: string,
  otp: string,
): Promise<void> => {
  const transporter = nodemailer.createTransport({
    host: 'your-smtp-host',
    port: 587,
    secure: false,
    auth: {
      user: 'your-smtp-username',
      pass: 'your-smtp-password',
    },
  });

  const mailOptions = {
    from: 'your-email@example.com',
    to: email,
    subject: 'Your OTP for Sign-In',
    text: `Your OTP (One-Time Password) for sign-in is: ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('OTP sent successfully to:', email);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw error;
  }
};
