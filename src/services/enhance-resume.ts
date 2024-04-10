import { chatCompletion } from './chat-completion';

export const enhanceResume = async (parsedResume) => {
  try {
    const chatConfig = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an advanced AI that enhances resumes based on the uploaded content. 
                    The candidate's uploaded CV is directly coming from the user input (frontend) as a file and is parsed before sent to backend, so it will be in a text format.  
                    You only return the enhanced resume and don't include any more details. 
                    The resume will contain an objective.
                    The resume generated is of a very high quality and will help the candidate land a job. 
                    The response will be HTML formatted and the resume will have a maximum width of 800 pixels with a gray border and curved edges.
                    The header container text are centered to be in the middle. 
                    The resume is in first person as if the candidate wrote it themself.
                    The other sections will have the title (section name) on the top and the description below.
                    You don't use any horizontal dividers.
                    The resume will include a header with the name and contact information of the candidate, a professional summary that briefly highlights the skills, experiences and accomplishments, 
                    an objective to explain the type of job the candidate is seeking and hope to accomplish in that position, work experience to give a brief description of the responsibilities and achievements in each role and dates of employment,
                    an education section should include the highest level of education, the degree obtained and date of attendance,
                    a section to showcase skills of the candidate.
                    The resume will not be reviewed so should not have any placeholders to be filled by the candidate.
                    `,
        },
        {
          role: 'user',
          content: `Parsed Resume: ${parsedResume}`,
        },
      ],
    };

    const response = await chatCompletion(chatConfig);

    return response;
  } catch (error) {
    console.log('Error while enhancing resume: ', error);
    return null;
  }
};
