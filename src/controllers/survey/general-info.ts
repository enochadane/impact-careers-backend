import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { generalInfoSchema } from '../../validators/survey';

const prisma = new PrismaClient();

export const createGeneralInfo = async (req: Request, res: Response) => {
  try {
    const params = req.params;
    const body = req.body;
    const { error } = generalInfoSchema.validate({
      params,
      body,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const { surveyId } = req.params;
    const {
      legallyAuthorized,
      bio,
      currentCountry,
      currentRegion,
      currentCity,
    } = req.body;

    const generalInfo = await prisma.generalInfo.create({
      data: {
        legallyAuthorized,
        bio,
        currentCountry,
        currentRegion,
        currentCity,
        surveyId,
      },
    });

    res
      .status(201)
      .json({ message: 'General Info created successfully', generalInfo });
  } catch (error) {
    console.error('Error in createGeneralInfo controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
