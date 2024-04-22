import { chatCompletion } from './chat-completion';

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const parseUserProfile = (userProfile) => {
  const userProfileString = `
      * Name: ${userProfile.firstName} ${userProfile.lastName}
      * Email: ${userProfile.email}
      * Summary: ${userProfile.survey.genralInfo.bio}
      * Skills: ${userProfile.survey.skills?.map((skill) => skill.name).join(', ')}
      * Work Experience: 
        * ${userProfile.survey.workHistories[0].jobTitle} at ${userProfile.survey.workHistories[0].companyName} (${formatDate(userProfile.survey.workHistories[0].startDate)} - ${formatDate(userProfile.survey.workHistories[0].endDate)})
          * ${userProfile.survey.workHistories[0].description}
      * Education:
        * ${userProfile.survey.educations[0].school}, ${userProfile.survey.educations[0].degree} in ${userProfile.survey.educations[0].fieldOfStudy} (${formatDate(userProfile.survey.educations[0].startDate)} - ${formatDate(userProfile.survey.educations[0].endDate)})
          * ${userProfile.survey.educations[0].description}
      * Certifications:
        * ${userProfile.survey.certifications[0].title} - ${userProfile.survey.certifications[0].issuingOrganization}
      `;

  return userProfileString;
};

export const generateResumeService = async (userProfile) => {
  const userProfileString = parseUserProfile(userProfile);

  try {
    const chatConfig = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an advanced AI that generates resume based on a user profile. 
                    The user profile is going to be given directly from the database record and going to be in a object format.
                    You only return the resume and don't include any more details. 
                    The resume will contain an objective. The resume does not include the Ideal Job description.
                    The resume generated is of a very high quality and will help the user land a job. 
                    The response will be html formatted and the resume will have a maximum width of 800 pixels with a gray border and curved edges.
                    The header container text are centered to be in the middle. 
                    The resume is in first person as if the user wrote it him self.
                    The other sections will have the title (section name) on the top and the description below.
                    You don't use any horizontal dividers.
                    The resume will include a header with the name and contact information of the user which will be provided as firstName, lastName, and email in the object coming from database a professional 
                    summary that briefly highlights the skills, experiences and accomplishments of the user, 
                    an objective to explain the type of job the user is seeking and hope to accomplish in that position.
                    work experience to give a brief description of the responsibilities and achievements in each role and dates of employment,
                    an education section should include the highest level of education, the degree obtained and date of attendance,
                    section to show case skills of the user.
                    The resume will not be reviewed so should not have any place holders to be filled by the user.
                    `,
        },
        {
          role: 'user',
          content: `**Please use the following information to generate a compelling resume in HTML format that highlights the user's skills and experience:**
                  ${userProfileString}
                  **Please improve the readability and flow of the text, and use strong action verbs to showcase the user's accomplishments.**
                  `,
        },
      ],
    };

    const response = await chatCompletion(chatConfig);

    return response;
  } catch (error) {
    console.log('Error while generating resume: ', error);
    return null;
  }
};

export const generateResumeTailoredForAJob = async (
  userProfile,
  jobDescription,
) => {
  const userProfileString = parseUserProfile(userProfile);

  try {
    const chatConfig = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an advanced AI that generates resume for a candidate profile that is tailored 
                    for a specific job description. 
                    The candidate profile is going to be given directly from the database record and going to be in a object format.
                    You only return the resume and don't include any more details. 
                    The resume will contain an objective. The resume does not include the Ideal Job description.
                    The resume generated is of a very high quality and will help the candidate land the job. 
                    The response will be html formatted and the resume will have a maximum width of 800 pixels with a gray border and curved edges.
                    The header container text are centered to be in the middle. 
                    The resume is in first person as if the candidate wrote it him self.
                    The other sections will have the title (section name) on the top and the description below.
                    You don't use any horizontal dividers.
                    The resume will include a header with the name and contact information of the candidate, a professional 
                    summary that briefly highlights the skills, experiences and accomplishments of the candidate, 
                    an objective to explain the type of job the candidate is seeking and hope to accomplish in that position.
                    work experience to give a brief description of the responsibilities and achievements in each role and dates of employment,
                    an education section should include the highest level of education, the degree obtained and date of attendance,
                    section to show case skills of the candidate.
                    The resume will not be reviewed so should not have any place holders to be filled by the candidate.
                    `,
        },
        {
          role: 'user',
          content: `**Please use the following information to generate a compelling resume in HTML format that highlights the user's skills and experience:**
                  ${userProfileString}
                  **Please improve the readability and flow of the text, and use strong action verbs to showcase the user's accomplishments.**
                  **Here's the job description.**
                  ${jobDescription}
                  `,
        },
      ],
    };

    const response = await chatCompletion(chatConfig);

    return response;
  } catch (error) {
    console.log('Error while generating resume tailored for a job: ', error);
    return null;
  }
};
