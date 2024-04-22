import { Request, Response } from 'express';
import path from 'path';
import { PrismaClient } from '@prisma/client';

import {
  generateResumeTailoredForAJob,
  generateResumeService,
} from '../services/generate-resume';
import { generatePdf } from '../services/generatePdf';
import { parseJSONFromHTML, parseJSONFromPDF } from '../services/parse-json';

const prisma = new PrismaClient();

export const generateResume = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const userProfile = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      include: {
        survey: {
          include: {
            genralInfo: true,
            skills: true,
            workHistories: true,
            certifications: true,
            educations: true,
            idealJob: true,
          },
        },
      },
    });

    const html = await generateResumeService(userProfile);
    const json = await parseJSONFromHTML(html);
    const pdfPath = await generatePdf(html, user.id);

    const savedResume = await prisma.resume.create({
      data: {
        user: { connect: { id: user.id } },
        pdfPath: pdfPath,
      },
    });

    await prisma.jSONResume.create({
      data: {
        json,
        resumeId: savedResume.id,
      },
    });

    res.status(200).send(savedResume);
  } catch (error) {
    console.error('Error generating resume:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const generateResumeBasedOnJobDescription = async (
  req: Request,
  res: Response,
) => {
  try {
    const user = res.locals.user;
    const { jobId } = req.params;

    const userProfile = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      include: {
        survey: {
          include: {
            genralInfo: true,
            skills: true,
            workHistories: true,
            certifications: true,
            educations: true,
            idealJob: true,
          },
        },
      },
    });

    const job = await prisma.job.findUnique({
      where: {
        id: jobId,
      },
      select: {
        title: true,
        description: true,
        country: true,
        region: true,
        city: true,
      },
    });

    const input = `
            Job title "${job.title}"
            Location "${job.country}, ${job.region}, ${job.city}"
            Job description: ${job.description}
            `;

    console.log('input: ', input);

    const generatedResume = await generateResumeTailoredForAJob(
      userProfile,
      input,
    );
    const pdfPath = await generatePdf(generatedResume, user.id);

    const savedResume = await prisma.resume.create({
      data: {
        user: { connect: { id: user.id } },
        pdfPath: pdfPath,
      },
    });

    res.status(200).send(savedResume);
  } catch (error) {
    console.error('Error generating resume for a job:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const pdfToJSON = async (req: Request, res: Response) => {
  try {
    const { base64String } = req.body;
    const jsonResume = await parseJSONFromPDF(base64String);

    res.status(200).send(jsonResume);
  } catch (error) {
    console.error('Error parsing json from pdf: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getResumesByUserId = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const resumes = await prisma.resume.findMany({
      where: {
        userId: user.id,
      },
    });

    res.status(200).json(resumes);
  } catch (error) {
    console.error('Error retrieving resumes for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getPdfByFilePath = async (req: Request, res: Response) => {
  try {
    const { filepath } = req.params;
    const absoluteFilePath = path.join(__dirname, '..', '..', filepath);

    res.sendFile(absoluteFilePath);
  } catch (error) {
    console.error('Error serving PDF file:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
