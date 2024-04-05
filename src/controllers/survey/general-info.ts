import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { generalInfoSchema } from '../../validators/survey';

const prisma = new PrismaClient();

export const createGeneralInfo = async (req: Request, res: Response) => {
  try {
    const {
      legallyAuthorized,
      bio,
      currentCountry,
      currentRegion,
      currentCity,
    } = req.body;

    const { error } = generalInfoSchema.validate({
      legallyAuthorized,
      bio,
      currentCountry,
      currentRegion,
      currentCity,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    const generalInfo = await prisma.generalInfo.create({
      data: {
        legallyAuthorized,
        bio,
        currentCountry,
        currentRegion,
        currentCity,
        surveyId: survey.id,
      },
    });

    if (generalInfo) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'GENERAL_INFO',
        },
      });
    }

    res
      .status(201)
      .json({ message: 'General Info created successfully', generalInfo });
  } catch (error) {
    console.error('Error in createGeneralInfo controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getGeneralInfo = async (req: Request, res: Response) => {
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

    const generalInfo = await prisma.generalInfo.findUnique({
      where: {
        surveyId: survey.id,
      },
    });

    if (!generalInfo) {
      return res.status(404).json({ message: 'General Info not found' });
    }

    res.status(200).json({ generalInfo });
  } catch (error) {
    console.error('Error in getGeneralInfo controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateGeneralInfo = async (req: Request, res: Response) => {
  try {
    const {
      legallyAuthorized,
      bio,
      currentCountry,
      currentRegion,
      currentCity,
    } = req.body;

    const { error } = generalInfoSchema.validate({
      legallyAuthorized,
      bio,
      currentCountry,
      currentRegion,
      currentCity,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    const updatedGeneralInfo = await prisma.generalInfo.update({
      where: {
        surveyId: survey.id,
      },
      data: {
        legallyAuthorized,
        bio,
        currentCountry,
        currentRegion,
        currentCity,
      },
    });

    res.status(200).json({
      message: 'General Info updated successfully',
      updatedGeneralInfo,
    });
  } catch (error) {
    console.error('Error in updateGeneralInfo controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
