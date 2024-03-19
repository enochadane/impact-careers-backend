import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  certificationSchema,
  updateCertificationSchema,
} from '../../validators/survey';
import { uuidSchema } from '../../validators';

const prisma = new PrismaClient();

export const createCertification = async (req: Request, res: Response) => {
  try {
    const {
      title,
      issuingOrganization,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
    } = req.body;

    const { error } = certificationSchema.validate({
      title,
      issuingOrganization,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
    });
    if (error) {
      console.log('Validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    const certificationsCount = await prisma.certification.count({
      where: {
        surveyId: survey.id,
      },
    });

    if (certificationsCount >= 10) {
      return res
        .status(400)
        .json({ message: 'Users can only save upto 10 certifications' });
    }

    const certification = await prisma.certification.create({
      data: {
        title,
        issuingOrganization,
        issueDate,
        expirationDate,
        credentialId,
        credentialUrl,
        surveyId: survey.id,
      },
    });

    if (certification) {
      await prisma.survey.update({
        where: {
          id: survey.id,
        },
        data: {
          completionStatus: 'CERTIFICATION',
        },
      });
    }

    res
      .status(201)
      .json({ message: 'Certification created successfully', certification });
  } catch (error) {
    console.error('Error in createCertification controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getCertificationsBySurveyId = async (
  req: Request,
  res: Response,
) => {
  try {
    const user = res.locals.user;
    const survey = await prisma.survey.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    const certifications = await prisma.certification.findMany({
      where: {
        surveyId: survey.id,
      },
    });

    const certificationsCount = await prisma.certification.count({
      where: {
        surveyId: survey.id,
      },
    });

    res.status(200).json({ certifications, count: certificationsCount });
  } catch (error) {
    console.error('Error in getAllCertifications controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getCertificationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    const certification = await prisma.certification.findUnique({
      where: {
        id,
      },
    });

    if (!certification) {
      return res.status(404).json({ message: 'Certification not found' });
    }

    res.status(200).json({ certification });
  } catch (error) {
    console.error('Error in getCertificationById controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateCertification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      issuingOrganization,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
    } = req.body;

    const { error } = updateCertificationSchema.validate({
      id,
      title,
      issuingOrganization,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
    });
    if (error) {
      console.log('Validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const updatedCertification = await prisma.certification.update({
      where: {
        id,
      },
      data: {
        title,
        issuingOrganization,
        issueDate,
        expirationDate,
        credentialId,
        credentialUrl,
      },
    });

    res.status(200).json({
      message: 'Certification updated successfully',
      updatedCertification,
    });
  } catch (error) {
    console.error('Error in updateCertification controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteCertification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { error } = uuidSchema.validate(req.params);
    if (error) {
      return res.status(422).json({ error: error.details[0].message });
    }

    await prisma.certification.delete({
      where: {
        id,
      },
    });

    res.status(204).json({ message: 'Certification deleted successfully' });
  } catch (error) {
    console.error('Error in deleteCertification controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
