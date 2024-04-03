import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { uuidSchema } from '../validators';
import { getAllJobsSchema } from '../validators/job';

const prisma = new PrismaClient();

export const toggleSavedJob = async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = res.locals.user;
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { error } = uuidSchema.validate(req.params);
  if (error) {
    return res.status(422).json({ error: error.details[0].message });
  }

  try {
    const existingSavedJob = await prisma.savedJob.findFirst({
      where: {
        userId: user.id,
        jobId: id,
      },
    });

    if (existingSavedJob) {
      await prisma.savedJob.delete({
        where: {
          id: existingSavedJob.id,
        },
      });

      return res.status(200).json({ message: 'Job unsaved successfully' });
    } else {
      const savedJob = await prisma.savedJob.create({
        data: {
          userId: user.id,
          jobId: id,
        },
      });

      return res
        .status(201)
        .json({ savedJob, message: 'Job saved successfully' });
    }
  } catch (error) {
    console.error('Error toggling saved job for user:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const getSavedJobsByUserId = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const skip = (page - 1) * pageSize;

    const { error } = getAllJobsSchema.validate(req.query);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const user = res.locals.user;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const savedJobs = await prisma.savedJob.findMany({
      where: {
        userId: user.id,
      },
      include: {
        job: true,
      },
      take: pageSize,
      skip,
    });
    const totalCount = await prisma.savedJob.count({
      where: { userId: user.id },
    });

    res.status(200).json({ totalCount, savedJobs });
  } catch (error) {
    console.error('Error fetching saved jobs for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
