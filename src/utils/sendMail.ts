import nodemailer from 'nodemailer';
import { jobMatchEmailTemplate, signInUpEmailTemplate } from './emailTemplate';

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

export const sendOTPByEmail = async (
  email: string,
  firstName: string,
  otp: string,
): Promise<void> => {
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

export const sendJobMatchEmail = async (
  email: string,
  firstName: string,
  jobTitle: string,
  jobDescription: string,
  jobUrl: string,
  pdfPath: string,
) => {
  try {
    const mailOptions = {
      from: {
        name: 'Impact Careers',
        address: process.env.SENDER,
      },
      to: email,
      subject: `Matched! We found a great match for you!`,
      html: jobMatchEmailTemplate(firstName, jobTitle, jobDescription, jobUrl),
      attachments: [
        {
          filename: 'resume.pdf',
          path: pdfPath,
          contentType: 'application/pdf',
        },
      ],
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending recommended job email:', error);
  }
};
