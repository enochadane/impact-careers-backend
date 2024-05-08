import { Request, Response } from 'express';
import {
  CareerLevel,
  EducationLevel,
  EmploymentType,
  JobCategory,
  LocationType,
  Prisma,
  PrismaClient,
} from '@prisma/client';
import { uuidSchema } from '../validators';
import {
  createJobSchema,
  getAllJobsSchema,
  updateJobSchema,
} from '../validators/job';
import { recommendJob } from '../services/recommend-job';

const prisma = new PrismaClient();

export const postScrapedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = req.body.jobs;
    const createdJobs = [];

    for (const job of jobs) {
      const createdJob = await prisma.job.create({
        data: {
          title: job.title || '',
          description: job.description || '',
          companyName: job.company || '',
          time: job.time || '',
          salary: job.salary || '',
          location: job.location || '',
          url: job.applyLink || job.link,
        },
      });
      createdJobs.push(createdJob);

      const input = `
        Job title ${job.title}
        Job description ${job.description}
        Location ${job.location}
       `;

      await recommendJob(input, createdJob.id);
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

export const createJob = async (req: Request, res: Response) => {
  try {
    const {
      title,
      companyName,
      industry,
      country,
      region,
      city,
      description,
      requirements,
      employmentType,
      locationType,
      compensation,
      skillIds,
      responsibilities,
    } = req.body;

    const { error } = createJobSchema.validate(req.body);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const job = await prisma.job.create({
      data: {
        title,
        companyName,
        industry,
        country,
        region,
        city,
        description,
        requirements,
        employmentType,
        locationType,
        compensation,
        skills: { connect: skillIds?.map((id: string) => ({ id })) },
        responsibilities,
      },
    });

    const input = `
      Job title ${title}
      Job description ${description}
      Location ${country}  ${region} ${city}
      Location type ${locationType}
      Industry ${industry}
      Requirements ${requirements}
      Employment type ${employmentType}
      Responsibilities ${responsibilities}
    `;

    await recommendJob(input, job.id);

    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const skip = (page - 1) * pageSize;

    const { error } = getAllJobsSchema.validate(req.query);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const filters: Prisma.JobWhereInput = {};

    if (req.query.title) {
      filters.title = {
        contains: req.query.title as string,
        mode: 'insensitive',
      };
    }

    if (req.query.locationType) {
      const locationType: LocationType[] = (req.query.locationType as string)
        .split(',')
        .map((type) => type as LocationType);

      filters.locationType = { in: locationType };
    }

    if (req.query.employmentType) {
      const employmentType: EmploymentType[] = (
        req.query.employmentType as string
      )
        .split(',')
        .map((type) => type as EmploymentType);

      filters.employmentType = { in: employmentType };
    }

    if (req.query.careerLevel) {
      const careerLevel: CareerLevel[] = (req.query.careerLevel as string)
        .split(',')
        .map((type) => type as CareerLevel);

      filters.careerLevel = { in: careerLevel };
    }

    if (req.query.educationLevel) {
      const educationLevel: EducationLevel[] = (
        req.query.educationLevel as string
      )
        .split(',')
        .map((type) => type as EducationLevel);

      filters.educationLevel = { in: educationLevel };
    }

    if (req.query.salaryRange) {
      const [minSalaryStr, maxSalaryStr] = (
        req.query.salaryRange as string
      ).split(',');
      const minSalary = parseFloat(minSalaryStr);
      const maxSalary = parseFloat(maxSalaryStr);
      if (!isNaN(minSalary) && !isNaN(maxSalary)) {
        filters.salary = { gte: minSalaryStr, lte: maxSalaryStr };
      } else {
        return res.status(422).json({ error: 'Invalid salary range format' });
      }
    }

    if (req.query.jobCategory) {
      const jobCategory: JobCategory[] = (req.query.jobCategory as string)
        .split(',')
        .map((type) => type as JobCategory);

      filters.category = { in: jobCategory };
    }

    const jobs = await prisma.job.findMany({
      take: pageSize,
      skip,
      where: {
        ...filters,
      },
    });
    const totalCount = await prisma.job.count({
      where: {
        ...filters,
      },
    });

    res.status(200).json({ totalCount, jobs });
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
    res.status(200).json({ job });
  } catch (error) {
    console.log('Error occurred while fetching job details: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      companyName,
      industry,
      country,
      region,
      city,
      description,
      requirements,
      employmentType,
      locationType,
      compensation,
      skillIds,
      responsibilities,
    } = req.body;

    const { error: idError } = uuidSchema.validate(req.params);
    if (idError) {
      return res.status(422).json({ error: idError.details[0].message });
    }

    const { error } = updateJobSchema.validate(req.body);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const existingJob = await prisma.job.findUnique({
      where: {
        id,
      },
    });

    if (!existingJob) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const updatedJob = await prisma.job.update({
      where: {
        id,
      },
      data: {
        title,
        companyName,
        industry,
        country,
        region,
        city,
        description,
        requirements,
        employmentType,
        locationType,
        compensation,
        skills: { connect: skillIds?.map((id: string) => ({ id })) },
        responsibilities,
      },
    });

    res
      .status(200)
      .json({ message: 'Job updated successfully', job: updatedJob });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const existingJob = await prisma.job.findUnique({
      where: {
        id,
      },
    });

    if (!existingJob) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await prisma.job.delete({
      where: {
        id,
      },
    });

    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
