import { PrismaClient } from '@prisma/client';
import { pinecone } from '../db/pinecone';
import { generateEmbedding } from './generate-embedding';
import { sendJobMatchEmail } from '../utils/sendMail';

const prisma = new PrismaClient();

export const recommendJob = async (input: string, jobId: string) => {
  try {
    const embedding = await generateEmbedding(input);

    const index = pinecone.index('job-matches');

    const queryResponse = await index.namespace('users').query({
      vector: embedding,
      topK: 3,
      includeValues: false,
    });

    const matches = queryResponse.matches.map((match) => ({
      id: match.id,
      score: match.score,
    }));

    const filteredMatches = matches.filter((match) => match.score >= 0.5);

    await index.namespace('jobs').upsert([
      {
        id: jobId,
        values: embedding,
      },
    ]);

    filteredMatches.forEach(async (match) => {
      const user = await prisma.user.findUnique({
        where: { id: match.id },
        select: {
          firstName: true,
          email: true,
        },
      });

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: {
          id: true,
          title: true,
          description: true,
        },
      });

      if (user && job) {
        const maxDescriptionLength = 200;
        const truncatedDescription =
          job.description.length > maxDescriptionLength
            ? job.description.substring(0, maxDescriptionLength) + '...'
            : job.description;

        await sendJobMatchEmail(
          user.email,
          user.firstName,
          job.title,
          truncatedDescription,
          `${process.env.FRONTEND_URL}/jobs/${job.id}`,
        );

        await prisma.recommendedJob.create({
          data: {
            user: { connect: { id: match.id } },
            job: { connect: { id: jobId } },
          },
        });
      }
    });
  } catch (error) {
    console.log('error on recommendJob function: ', error);
  }
};
