import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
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

export const updateUserInfo = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName } = req.body;
    const user = res.locals.user;
    const userInfo = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
    });

    if (!userInfo) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!firstName || !lastName) {
      return res
        .status(400)
        .json({ message: 'First name and last name are required' });
    }

    const updatedUserInfo = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        firstName,
        lastName,
      },
    });

    res.status(200).json({
      message: 'User info updated successfully',
      updatedUserInfo,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
