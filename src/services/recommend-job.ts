import { pinecone } from '../db/pinecone';
import { generateEmbedding } from './generate-embedding';

export const recommendJob = async (input: string) => {
  try {
    const embedding = await generateEmbedding(input);

    const index = pinecone.index('impact-careers');

    const queryResponse = await index.namespace('users').query({
      vector: embedding,
      topK: 3,
      includeValues: false,
    });

    console.log('pinecone response', queryResponse);
  } catch (error) {
    console.log('error while sending chat request to openai: ', error);
  }
};
