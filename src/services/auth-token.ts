import jwt from 'jsonwebtoken';
import { isNil } from 'lodash';
import { PrismaClient } from '@prisma/client';

import configs from '../configs/app.configs';

const prisma = new PrismaClient();
const jwtHashAlgorithm = 'HS256';

interface TokenPayload {
  email: string;
}

const getAccessToken = async (payload: TokenPayload) => {
  return jwt.sign(payload, configs.JWT_ACCESS_TOKEN_SECRET_KEY, {
    algorithm: jwtHashAlgorithm,
    expiresIn: '12h',
  });
};

const validateAccessToken = async (accessToken: string) => {
  try {
    const payload = jwt.verify(
      accessToken,
      configs.JWT_ACCESS_TOKEN_SECRET_KEY,
    ) as TokenPayload;

    if (!payload.email) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
      include: {
        roles: true,
      },
    });

    if (isNil(user)) {
      return null;
    }

    return user;
  } catch (error) {
    console.log('Error validating access token: ', error);
    return null;
  }
};

const getRefreshToken = async (payload: TokenPayload) => {
  return jwt.sign(payload, configs.JWT_REFRESH_TOKEN_SECRET_KEY, {
    algorithm: jwtHashAlgorithm,
    expiresIn: '90d',
  });
};

const validateRefreshToken = async (refreshToken: string) => {
  try {
    const payload = jwt.verify(
      refreshToken,
      configs.JWT_REFRESH_TOKEN_SECRET_KEY,
    ) as TokenPayload;

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    if (isNil(user)) {
      return null;
    }

    return user.email;
  } catch (error) {
    console.log('Error validating refresh token: ', error);
    return null;
  }
};

export {
  getAccessToken,
  validateAccessToken,
  getRefreshToken,
  validateRefreshToken,
};
