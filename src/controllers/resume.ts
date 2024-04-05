import { Request, Response } from 'express';
import path from 'path';
import { PrismaClient } from '@prisma/client';

import { enhanceResume } from '../services/enhance-resume';
import { generatePdf } from '../services/generatePdf';
import { extractTextFromPDF } from '../utils/pdf-extractor';

const prisma = new PrismaClient();

export const generateEnhancedResume = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const candidateProfile = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
      include: {
        genralInfo: true,
        skills: true,
        workHistories: true,
        certifications: true,
        educations: true,
        idealJob: {
          include: {
            skills: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!candidateProfile) {
      return res.status(404).json({ message: 'Candidate profile not found' });
    }

    const { resume } = req.body;
    const parsedResume = await extractTextFromPDF(resume);

    const enhancedResume = await enhanceResume(candidateProfile, parsedResume);
    const pdfPath = await generatePdf(enhancedResume, candidateProfile.id);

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
