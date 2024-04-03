import { PrismaClient } from '@prisma/client';
import { generateEmbedding } from './generate-embedding';
import { pinecone } from '../db/pinecone';

const prisma = new PrismaClient();

export const saveUserProfileToPinecone = async (userId: string) => {
  const userSurvey = await prisma.survey.findUnique({
    where: {
      userId,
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

  const input = `
      general info ${userSurvey.genralInfo}
      skills ${userSurvey.skills}
      work history ${userSurvey.workHistories}
      certifications ${userSurvey.certifications}
      education ${userSurvey.educations}
      ideal job ${userSurvey.idealJob}
    `;

  const embedding = await generateEmbedding(input);
  const index = pinecone.index('impact-careers');

  const upsertResponse = await index.namespace('users').upsert([
    {
      id: userId,
      values: embedding,
    },
  ]);

  console.log('upsert response: ', upsertResponse);
};
