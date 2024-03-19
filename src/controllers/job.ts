import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { uuidSchema } from '../validators';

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

export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await prisma.job.findMany({});
    res.status(200).json(jobs);
  } catch (error) {
    console.log('Error occured while fetching jobs: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  const { id } = req.params;

  const { error } = uuidSchema.validate(req.params);
  if (error) {
    return res.status(422).json({ error: error.details[0].message });
  }

  try {
    const job = await prisma.job.findUnique({
      where: {
        id,
      },
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json(job);
  } catch (error) {
    console.log('Error occurred while fetching job details: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
