import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { skillSurveySchema } from '../../validators/survey';

const prisma = new PrismaClient();

export const addSkillsToSurvey = async (req: Request, res: Response) => {
  const { skillIds } = req.body;

  const { error } = skillSurveySchema.validate({ skillIds });

  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    const skills = await prisma.skill.findMany({
      where: {
        id: {
          in: skillIds,
        },
      },
    });

    if (skills.length !== skillIds.length) {
      return res.status(400).json({ message: 'Some skills not found' });
    }

    const surveySkills = await prisma.survey.update({
      where: { id: survey.id },
      data: {
        skills: {
          connect: skills,
        },
      },
    });

    if (surveySkills) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'SKILL',
        },
      });
    }

    res.status(200).json({ message: 'Skills added successfully' });
  } catch (error) {
    console.error('Error adding skills to survey:', error);
    res.status(500).json({ message: 'Error adding skills to survey' });
  }
};

export const getSurveySkills = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
      include: {
        skills: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    res.status(200).json({ skills: survey.skills });
  } catch (error) {
    console.error('Error retrieving survey skills:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
