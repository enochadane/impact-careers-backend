// const OpenAI = require('openai');
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: 'OPENAI_KEY_PLACEHOLDER',
});

export const chatCompletion = async (chatConfig) => {
  try {
    const completion = await openai.chat.completions.create(chatConfig);

    return completion.choices[0].message.content;
  } catch (error) {
    console.log('error while sending chat request to openai: ', error);
  }
};
