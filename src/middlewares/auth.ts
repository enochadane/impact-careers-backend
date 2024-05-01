import { Request, Response, NextFunction } from 'express';
import { isNil } from 'lodash';

import { validateAccessToken } from '../services/auth-token';

const isAuthorized = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (isNil(token)) {
      throw new Error('Authentication token is missing or invalid');
    }

    const user = await validateAccessToken(token);

    if (isNil(user)) {
      throw new Error('User authentication failed or token expired');
    }

    res.locals.user = user;

    next();
  } catch (e) {
    return res.status(400).json({ error: (e as Error).message });
  }
};

const isEmployer = (req: Request, res: Response, next: NextFunction) => {
  const user = res.locals.user;

  const isEmployer = user.roles.some((role) => role.name === 'EMPLOYER');

  if (isEmployer) {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden' });
  }
};

export { isAuthorized, isEmployer };
