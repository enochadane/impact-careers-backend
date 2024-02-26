import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getSurvey = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
      include: {
        genralInfo: true,
        skills: true,
        workHistory: true,
        certifications: true,
        education: true,
        idealJob: true,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    res.status(200).json({ survey });
  } catch (error) {
    console.error('Error in getSurvey controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
