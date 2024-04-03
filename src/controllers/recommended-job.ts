import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { getAllJobsSchema } from '../validators/job';

const prisma = new PrismaClient();

export const getRecommendedJobsByUserId = async (
  req: Request,
  res: Response,
) => {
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

    const recommendedJobs = await prisma.recommendedJob.findMany({
      where: {
        userId: user.id,
      },
      include: {
        job: true,
      },
      take: pageSize,
      skip,
    });
    const totalCount = await prisma.recommendedJob.count({
      where: {
        userId: user.id,
      },
    });

    res.status(200).json({ totalCount, recommendedJobs });
  } catch (error) {
    console.log('Error occured while fetching jobs: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
