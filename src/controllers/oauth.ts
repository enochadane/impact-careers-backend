import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';

import { getAccessToken, getRefreshToken } from '../services/auth-token';

dotenv.config({
  path: process.env.NODE_ENV === 'production' ? '.env' : '.env.local',
});

const FACEBOOK_CLIENT_ID = process.env.FACEBOOK_CLIENT_ID;
const FACEBOOK_CLIENT_SECRET = process.env.FACEBOOK_CLIENT_SECRET;
const FACEBOOK_REDIRECT_URI = process.env.FACEBOOK_REDIRECT_URI;

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;
const LINKEDIN_REDIRECT_URI = process.env.LINKEDIN_REDIRECT_URI;

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI,
);

const prisma = new PrismaClient();

export const initiateGoogleLogin = async (req: Request, res: Response) => {
  res.header(
    'Access-Control-Allow-Origin',
    'http://localhost:3000, https://dev.impactcareers.com, https://app.impactcareers.com',
  );

  res.header('Referrer-Policy', 'no-referrer-when-downgrade');

  const authorizeUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: 'https://www.googleapis.com/auth/userinfo.profile openid email',
    prompt: 'consent',
  });

  res.status(200).json({ url: authorizeUrl });
};

const getGoogleUserData = async (access_token) => {
  const res = await fetch(
    `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`,
  );
  const data = await res.json();
  return data;
};

export const continueWithGoogle = async (req: Request, res: Response) => {
  const { code } = req.query;

  if (!code) {
    return res.status(401).json({ error: 'Authorization code not provided!' });
  }

  try {
    const tokenSet = await client.getToken(code as string);
    await client.setCredentials(tokenSet.tokens);

    const googleUser = client.credentials;
    const userInfo = await getGoogleUserData(googleUser.access_token);

    const email = userInfo.email;
    const firstName = userInfo.given_name;
    const lastName = userInfo.family_name;

    let user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const accessToken = await getAccessToken({ email: user.email });
      const refreshToken = await getRefreshToken({ email: user.email });
      res.status(200).json({
        message: 'User successfully signed in with google',
        accessToken,
        refreshToken,
      });
    } else {
      user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          verified: true,
        },
      });

      const accessToken = await getAccessToken({ email: user.email });
      const refreshToken = await getRefreshToken({ email: user.email });
      res.status(201).json({
        message: 'User successfully registered with google',
        accessToken,
        refreshToken,
      });
    }
  } catch (error) {
    console.error('Error with signing in with Google', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const initiateLinkedinLogin = async (req: Request, res: Response) => {
  const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&state=987654321&scope=profile email openid&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${LINKEDIN_REDIRECT_URI}`;
  res.status(200).json({ url });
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
        redirect_uri: LINKEDIN_REDIRECT_URI,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const accessToken = tokenResponse.data.access_token;

    const userInfoResponse = await fetch(
      'https://api.linkedin.com/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    const userInfo = await userInfoResponse.json();

    let user = await prisma.user.findUnique({
      where: { email: userInfo.email },
    });

    if (user) {
      const accessToken = await getAccessToken({ email: user.email });
      const refreshToken = await getRefreshToken({ email: user.email });
      res.status(200).json({
        message: 'User successfully signed in with linkedin',
        accessToken,
        refreshToken,
      });
    } else {
      user = await prisma.user.create({
        data: {
          email: userInfo.email,
          firstName: userInfo.given_name,
          lastName: userInfo.family_name,
          verified: true,
        },
      });

      const accessToken = await getAccessToken({ email: user.email });
      const refreshToken = await getRefreshToken({ email: user.email });
      res.status(201).json({
        message: 'User successfully registered with linkedin',
        accessToken,
        refreshToken,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send('Error logging in with LinkedIn');
  }
};

export const initiateFacebookLogin = async (req: Request, res: Response) => {
  const url = `https://www.facebook.com/v13.0/dialog/oauth?client_id=${FACEBOOK_CLIENT_ID}&redirect_uri=${FACEBOOK_REDIRECT_URI}&state=987654321`;
  res.status(200).json({ url });
};

export const continueWithFacebook = async (req: Request, res: Response) => {
  const { code } = req.query;

  try {
    const { data } = await axios.get(
      `https://graph.facebook.com/v16.0/oauth/access_token?client_id=${FACEBOOK_CLIENT_ID}&client_secret=${FACEBOOK_CLIENT_SECRET}&code=${code}&redirect_uri=${FACEBOOK_REDIRECT_URI}`,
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
      const accessToken = await getAccessToken({ email: user.email });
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

      const accessToken = await getAccessToken({ email: user.email });
      res.status(201).json({ accessToken });
    }
  } catch (error) {
    console.error('Error during Facebook Sign-In:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
