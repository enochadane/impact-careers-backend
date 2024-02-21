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

export const getGeneralInfo = async (req: Request, res: Response) => {
  try {
    const { surveyId } = req.params;

    const generalInfo = await prisma.generalInfo.findUnique({
      where: {
        surveyId: surveyId,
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
    const { surveyId } = req.params;
    const updatedFields = req.body;

    const updatedGeneralInfo = await prisma.generalInfo.update({
      where: {
        surveyId: surveyId,
      },
      data: {
        ...updatedFields,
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
