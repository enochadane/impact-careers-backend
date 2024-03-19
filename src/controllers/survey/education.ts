import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import {
  educationSchema,
  updateEducationSchema,
} from '../../validators/survey';
import { uuidSchema } from '../../validators';

const prisma = new PrismaClient();

export const createEducation = async (req: Request, res: Response) => {
  try {
    const { school, degree, fieldOfStudy, startDate, endDate, description } =
      req.body;

    const { error } = educationSchema.validate(req.body);
    if (error) {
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

    const educationsCount = await prisma.education.count({
      where: {
        surveyId: survey.id,
      },
    });

    if (educationsCount >= 5) {
      return res
        .status(400)
        .json({ message: 'Users can only save upto 5 education records' });
    }

    const newEducation = await prisma.education.create({
      data: {
        school,
        degree,
        fieldOfStudy,
        startDate,
        endDate,
        description,
        surveyId: survey.id,
      },
    });

    if (newEducation) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'EDUCATION',
        },
      });
    }

    res.status(201).json({
      message: 'Education created successfully',
      education: newEducation,
    });
  } catch (error) {
    console.error('Error in createEducation controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getEducationsBySurveyId = async (req: Request, res: Response) => {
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

    const educations = await prisma.education.findMany({
      where: {
        surveyId: survey.id,
      },
    });

    const educationsCount = await prisma.education.count({
      where: {
        surveyId: survey.id,
      },
    });

    res.status(200).json({ educations, count: educationsCount });
  } catch (error) {
    console.error('Error in getEducationsBySurveyId controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getEducationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const education = await prisma.education.findUnique({
      where: {
        id,
      },
    });

    if (!education) {
      return res.status(404).json({ message: 'Education not found' });
    }

    res.status(200).json({ education });
  } catch (error) {
    console.error('Error in getEducationById controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { school, degree, fieldOfStudy, startDate, endDate, description } =
      req.body;

    const { error } = updateEducationSchema.validate({
      id,
      ...req.body,
    });

    if (error) {
      return res.status(422).json({ message: error.details[0].message });
    }

    const updatedEducation = await prisma.education.update({
      where: {
        id,
      },
      data: {
        school,
        degree,
        fieldOfStudy,
        startDate,
        endDate,
        description,
      },
    });

    res
      .status(200)
      .json({ message: 'Education updated successfully', updatedEducation });
  } catch (error) {
    console.error('Error in updateEducation controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const deletedEducation = await prisma.education.delete({
      where: {
        id,
      },
    });

    if (!deletedEducation) {
      return res.status(404).json({ message: 'Education not found' });
    }

    res.status(204).json({ message: 'Education deleted successfully' });
  } catch (error) {
    console.error('Error in deleteEducation controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
