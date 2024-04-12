import { Request, Response } from 'express';
import path from 'path';
import { PrismaClient } from '@prisma/client';

import { generateResumeService } from '../services/generate-resume';
import { generatePdf } from '../services/generatePdf';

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

    const generatedResume = await generateResumeService(userProfile);
    const pdfPath = await generatePdf(generatedResume, user.id);

    const savedResume = await prisma.resume.create({
      data: {
        user: { connect: { id: user.id } },
        pdfPath: pdfPath,
      },
    });

    res.status(200).send(savedResume);
  } catch (error) {
    console.error('Error enhancing Resume:', error);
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
