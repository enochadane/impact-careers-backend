import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { idealJobSchema, updateIdealJobSchema } from '../../validators/survey';
import { saveUserProfileToPinecone } from '../../services/pinecone-service';

const prisma = new PrismaClient();

export const createIdealJob = async (req: Request, res: Response) => {
  try {
    const {
      jobTitle,
      preferredIndustry,
      employmentType,
      locationType,
      preferredCompensation,
      preferredCountry,
      preferredRegion,
      preferredCity,
      skillIds,
      desiredResponsibilities,
      additionalComments,
    } = req.body;

    const { error } = idealJobSchema.validate({
      jobTitle,
      preferredIndustry,
      employmentType,
      locationType,
      preferredCompensation,
      preferredCountry,
      preferredRegion,
      preferredCity,
      skillIds,
      desiredResponsibilities,
      additionalComments,
    });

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

    const idealJob = await prisma.idealJob.create({
      data: {
        jobTitle,
        preferredIndustry,
        employmentType,
        locationType,
        preferredCompensation,
        preferredCountry,
        preferredRegion,
        preferredCity,
        desiredResponsibilities,
        additionalComments,
        surveyId: survey.id,
        skills: {
          connect: skillIds.map((id: string) => ({ id })),
        },
      },
      include: {
        skills: true,
      },
    });

    if (idealJob) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'COMPLETED',
        },
      });
    }

    await saveUserProfileToPinecone(user.id);

    res
      .status(201)
      .json({ message: 'Ideal Job created successfully', idealJob });
  } catch (error) {
    console.error('Error in createIdealJob controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getIdealJob = async (req: Request, res: Response) => {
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

    const idealJob = await prisma.idealJob.findUnique({
      where: {
        surveyId: survey.id,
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

    if (!idealJob) {
      return res.status(404).json({ message: 'Ideal Job not found' });
    }

    res.status(200).json({ idealJob });
  } catch (error) {
    console.error('Error in getIdealJob controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateIdealJob = async (req: Request, res: Response) => {
  try {
    const {
      jobTitle,
      preferredIndustry,
      employmentType,
      locationType,
      preferredCompensation,
      preferredCountry,
      preferredRegion,
      preferredCity,
      skillIds,
      desiredResponsibilities,
      additionalComments,
    } = req.body;

    const { error } = updateIdealJobSchema.validate({
      jobTitle,
      preferredIndustry,
      employmentType,
      locationType,
      preferredCompensation,
      preferredCountry,
      preferredRegion,
      preferredCity,
      skillIds,
      desiredResponsibilities,
      additionalComments,
    });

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

    const updatedIdealJob = await prisma.idealJob.update({
      where: {
        surveyId: survey.id,
      },
      data: {
        jobTitle,
        preferredIndustry,
        employmentType,
        locationType,
        preferredCompensation,
        preferredCountry,
        preferredRegion,
        preferredCity,
        desiredResponsibilities,
        additionalComments,
        skills: {
          set: skillIds.map((id: string) => ({ id })),
        },
      },
    });

    await saveUserProfileToPinecone(user.id);

    res.status(200).json({
      message: 'Ideal Job updated successfully',
      updatedIdealJob,
    });
  } catch (error) {
    console.error('Error in updateIdealJob controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
