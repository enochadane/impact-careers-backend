import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import {
  updateWorkHistorySchema,
  workHistorySchema,
} from '../../validators/survey';
import { uuidSchema } from '../../validators';

const prisma = new PrismaClient();

export const createWorkHistory = async (req: Request, res: Response) => {
  try {
    const {
      jobTitle,
      companyName,
      industry,
      employmentType,
      locationType,
      startDate,
      endDate,
      description,
    } = req.body;

    const { error } = workHistorySchema.validate({
      jobTitle,
      companyName,
      industry,
      employmentType,
      locationType,
      startDate,
      endDate,
      description,
    });
    if (error) {
      console.log('Validation error', error);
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

    const workHistoryCount = await prisma.workHistory.count({
      where: {
        surveyId: survey.id,
      },
    });

    if (workHistoryCount >= 10) {
      return res
        .status(400)
        .json({ message: 'Users can only save upto 10 work experiences' });
    }

    const workHistory = await prisma.workHistory.create({
      data: {
        jobTitle,
        companyName,
        industry,
        employmentType,
        locationType,
        startDate,
        endDate,
        description,
        surveyId: survey.id,
      },
    });

    if (workHistory) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'WORK_HISTORY',
        },
      });
    }

    res
      .status(201)
      .json({ message: 'Work History created successfully', workHistory });
  } catch (error) {
    console.error('Error in createWorkHistory controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getWorkHistoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const workHistory = await prisma.workHistory.findUnique({
      where: {
        id,
      },
    });

    if (!workHistory) {
      return res.status(404).json({ message: 'Work History not found' });
    }

    res.status(200).json({ workHistory });
  } catch (error) {
    console.error('Error in getWorkHistoryById controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getWorkHistoriesBySurveyId = async (
  req: Request,
  res: Response,
) => {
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

    const workHistories = await prisma.workHistory.findMany({
      where: {
        surveyId: survey.id,
      },
    });

    const workHistoryCount = await prisma.workHistory.count({
      where: {
        surveyId: survey.id,
      },
    });

    res.status(200).json({ workHistories, count: workHistoryCount });
  } catch (error) {
    console.error('Error in getAllWorkHistory controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateWorkHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      jobTitle,
      companyName,
      industry,
      employmentType,
      locationType,
      startDate,
      endDate,
      description,
    } = req.body;

    const { error } = updateWorkHistorySchema.validate({
      id,
      jobTitle,
      companyName,
      industry,
      employmentType,
      locationType,
      startDate,
      endDate,
      description,
    });
    if (error) {
      console.log('Validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const updatedWorkHistory = await prisma.workHistory.update({
      where: {
        id,
      },
      data: {
        jobTitle,
        companyName,
        industry,
        employmentType,
        locationType,
        startDate,
        endDate,
        description,
      },
    });

    res.status(200).json({
      message: 'Work history updated successfully',
      updatedWorkHistory,
    });
  } catch (error) {
    console.error('Error in updateWorkHistory controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteWorkHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    await prisma.workHistory.delete({
      where: {
        id,
      },
    });

    res.status(204).json({ message: 'Work history deleted successfully' });
  } catch (error) {
    console.error('Error in deleteWorkHistory controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
