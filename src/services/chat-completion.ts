import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPEN_AI_KEY,
});

export const chatCompletion = async (chatConfig) => {
  try {
    const completion = await openai.chat.completions.create(chatConfig);

    return completion.choices[0].message.content;
  } catch (error) {
    console.log('error while sending chat request to openai: ', error);
  }
};
