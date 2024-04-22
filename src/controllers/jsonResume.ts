import fs from 'fs';

import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateResumeFromJSON } from '../services/generate-resume';
import { generatePdf } from '../services/generatePdf';

const prisma = new PrismaClient();

export const getJSONResume = async (req: Request, res: Response) => {
  try {
    const { resumeId } = req.params;

    const jsonResume = await prisma.jSONResume.findUnique({
      where: {
        resumeId,
      },
    });

    res.status(200).json({ jsonResume });
  } catch (error) {
    console.error('Error retrieving json data of a resume: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateJSONResume = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;
    const { resumeId } = req.params;
    const { json } = req.body;

    const html = await generateResumeFromJSON(json);
    const pdfPath = await generatePdf(html, user.id);

    const resume = await prisma.resume.findUnique({
      where: {
        id: resumeId,
      },
      select: {
        pdfPath: true,
      },
    });

    const oldPdfPath = resume.pdfPath;

    await prisma.resume.update({
      where: {
        id: resumeId,
      },
      data: {
        pdfPath,
      },
    });

    const jsonResume = await prisma.jSONResume.update({
      where: {
        resumeId,
      },
      data: {
        json,
      },
    });

    fs.unlink(oldPdfPath, (err) => {
      if (err) throw err;
    });

    res
      .status(200)
      .json({ message: 'Resume updated successfully.', jsonResume });
  } catch (error) {
    console.error('Error updating resume: ', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
