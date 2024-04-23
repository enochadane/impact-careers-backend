/* eslint-disable indent */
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
      ${userProfile.survey.workHistories
        .map(
          (workHistory) => `
        * ${workHistory.id}
        * ${workHistory.jobTitle} at ${workHistory.companyName} (${formatDate(workHistory.startDate)} - ${formatDate(workHistory.endDate)})
          * ${workHistory.description}`,
        )
        .join('\n')}
      * Education:
      ${userProfile.survey.educations
        .map(
          (education) => `
        * ${education.id}
        * ${education.school}, ${education.degree} in ${education.fieldOfStudy} (${formatDate(education.startDate)} - ${formatDate(education.endDate)})
          * ${education.description}`,
        )
        .join('\n')}
      * Certifications:
      ${userProfile.survey.certifications
        .map(
          (certification) => `
        * ${certification.id}
        * ${certification.title} - ${certification.issuingOrganization}`,
        )
        .join('\n')}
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
                    You should enhance/rephrase the wordings and make it look professional.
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

export const generateResumeFromJSON = async (json) => {
  try {
    const chatConfig = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an advanced AI that generates resume for a candidate profile based on the provided json data.
                    This JSON object represents the information extracted from a candidate's resume. Please use this information to generate an HTML formatted resume with a professional layout. The resume should be visually appealing and easy to read.
                    Here's a breakdown of the JSON structure and how it should be reflected in the HTML:
                    * skills:  This array contains the skills mentioned in the resume. You can display them as a bulleted list under a "Skills" heading.
                    * educations: This array contains objects representing education entries. Each object should be displayed under an "Education" heading with the following details:
                        * school: Name of the school/institution.
                        * degree: Degree obtained.
                        * fieldOfStudy: Field of study pursued.
                        * startDate: Start date of the education (if provided). You can display it as "Started: startDate".
                        * endDate: End date of the education (if provided). You can display it as "Completed: endDate".
                        * description:  Brief description of the education (if provided). Include it under the school name.
                    * workHistories: This array contains objects representing work history entries. Each object should be displayed under a "Work Experience" heading with the following details:
                        * jobTitle: Title of the position held.
                        * companyName: Name of the company worked for.
                        * startDate: Start date of the employment (if provided). You can display it as "Started: startDate".
                        * endDate: End date of the employment (if provided). You can display it as "Present" if endDate is missing, otherwise use "Ended: endDate".
                        * description: Brief description of the responsibilities and achievements (if provided). Include it under the job title and company name.
                    * certifications: (Optional) This array contains objects representing certifications (if included in the JSON). You can display them under a "Certifications" heading similar to education entries.  
                    * generalInfo: This object contains general information about the candidate.
                        * name: First name and Last name of the candidate.
                        * email: Email of the candidate.
                        * bio: Brief summary about the candidate. You can display it under a "Summary" or "About Me" heading.
                    `,
        },
        {
          role: 'user',
          content: `**Please use the following information to generate a compelling resume in HTML format that highlights the user's skills and experience:**
                  ${json}
                  `,
        },
      ],
    };

    const response = await chatCompletion(chatConfig);

    const jsonData = json;

    // Use template literals to insert values from jsonData
    const processedHTML = response.replace(/{{([^}]+)}}/g, (match, key) => {
      return jsonData[key] || ''; // Use empty string if key is missing
    });

    return processedHTML;
  } catch (error) {
    console.log('Error while generating resume tailored for a job: ', error);
    return null;
  }
};
