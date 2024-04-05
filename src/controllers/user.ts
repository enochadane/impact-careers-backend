import { Request, Response } from 'express';

export const getUserInfo = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Error in getUserByEmail controller:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
