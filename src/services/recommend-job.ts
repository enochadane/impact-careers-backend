import { PrismaClient } from '@prisma/client';
import { pinecone } from '../db/pinecone';
import { generateEmbedding } from './generate-embedding';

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

    const filteredMatches = matches.filter((match) => match.score >= 0.75);

    await index.namespace('jobs').upsert([
      {
        id: jobId,
        values: embedding,
      },
    ]);

    filteredMatches.forEach(async (match) => {
      await prisma.recommendedJob.create({
        data: {
          user: { connect: { id: match.id } },
          job: { connect: { id: jobId } },
        },
      });
    });
  } catch (error) {
    console.log('error on recommendJob function: ', error);
  }
};
