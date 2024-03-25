import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { saveJobSchema } from '../validators/saved-jobs';

const prisma = new PrismaClient();

export const saveJobForUser = async (req: Request, res: Response) => {
  const { jobId } = req.params;

  const user = res.locals.user;
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { error } = saveJobSchema.validate(req.params);
  if (error) {
    return res.status(422).json({ error: error.details[0].message });
  }

  try {
    const savedJob = await prisma.savedJob.create({
      data: {
        userId: user.id,
        jobId,
      },
    });

    res.status(201).json({ savedJob });
  } catch (error) {
    console.error('Error saving job for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getSavedJobsForUser = async (req: Request, res: Response) => {
  const user = res.locals.user;
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  try {
    const savedJobs = await prisma.savedJob.findMany({
      where: {
        userId: user.id,
      },
      include: {
        job: true,
      },
    });

    res.status(200).json({ savedJobs });
  } catch (error) {
    console.error('Error fetching saved jobs for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteSavedJob = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    await prisma.savedJob.delete({
      where: {
        id,
      },
    });

    res.status(204).json({ message: 'Saved job deleted successfully' });
  } catch (error) {
    console.error('Error deleting saved job:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
