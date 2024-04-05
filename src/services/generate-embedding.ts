import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPEN_AI_KEY,
});

export const generateEmbedding = async (input: string) => {
  const embedding = await openai.embeddings.create({
    model: 'text-embedding-ada-002',
    input,
    encoding_format: 'float',
  });

  console.log(embedding);
  return embedding.data[0].embedding;
};
