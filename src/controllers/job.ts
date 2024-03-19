import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const postScrapedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = req.body.jobs;
    const createdJobs = [];

    for (const job of jobs) {
      const createdJob = await prisma.job.create({
        data: {
          title: job.title,
          description: job.description,
          companyName: job.company,
          time: job.time,
          salary: job.salary || '',
          location: job.location,
          url: job.applyLink || job.link,
        },
      });
      createdJobs.push(createdJob);
    }

    res.status(201).json({
      message: 'Scraped jobs created successfully',
      data: createdJobs,
    });
  } catch (error) {
    console.error('Error creating scraped jobs:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { postScrapedJobs };
