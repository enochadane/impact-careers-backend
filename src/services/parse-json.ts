import { chatCompletion } from './chat-completion';

export const parseJSONFromPDF = async (base64String) => {
  const res = await fetch(`${process.env.PDF_PARSER_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ base64_data: base64String }),
  });

  if (!res.ok) {
    throw new Error(`HTTP error! Status: ${res.status}`);
  }

  const data = await res.json();
  const resume = data.text;

  const response = await parseJSONFromHTML(resume);

  return response;
};

export const parseJSONFromHTML = async (html) => {
  try {
    const chatConfig = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an advanced AI that can take HTML formatted resume of a candidate as an input and return in JSON format. Please analyze the HTML content and create a JSON object that replicates the information EXACTLY as it appears in the resume. Do not paraphrase, rephrase, or modify the wording in any way. The JSON object should include the following fields, even if they are empty in the resume:

          * skills: Array of extracted skills mentioned in the resume (e.g., from a "Skills" section or similar).
          * educations: Array of objects with the following properties for each education entry:
              * school: Name of the school/institution (e.g., from a "Education" section or similar).
              * degree: Degree obtained (e.g., from a "Education" section or similar).
              * fieldOfStudy: Field of study pursued (e.g., from a "Education" section or similar).
              * startDate: Start date of the education (if mentioned). You can look for keywords like "attended" or "graduated" followed by dates.
              * endDate: End date of the education (if mentioned).  You can look for keywords like "present" or "completed" followed by dates.
              * description: Brief description of the education (if mentioned, look for details within the "Education" section or similar).
          * workHistories: Array of objects with the following properties for each work history entry:
              * jobTitle: Title of the position held (e.g., from a "Work Experience" section or similar).
              * companyName: Name of the company worked for (e.g., from a "Work Experience" section or similar).
              * industry: Industry of the company (if mentioned, look for keywords or phrases related to the industry).
              * employmentType: Employment type (e.g., full-time, part-time) (if mentioned, look for keywords related to employment types).
              * locationType: Location type (e.g., on-site, remote) (if mentioned, look for keywords related to location types).
              * startDate: Start date of the employment (if mentioned). You can look for keywords like "started" or "employed" followed by dates.
              * endDate: End date of the employment (if mentioned). You can look for keywords like "present" or "left" followed by dates, or look for the latest date mentioned.
              * description: Brief description of the responsibilities and achievements (if mentioned in the "Work Experience" section or similar).
          * certifications: Array of objects with the following properties for each certification entry:  **(Optional, if your resume format includes certifications)**
              * title: Title of the certification (e.g., from a "Certifications" section or similar).
              * issuingOrganization: Organization that issued the certification (if mentioned, look for keywords like "issued by").
              * issueDate: Date of certification issuance (if mentioned).
              * expirationDate: Date of certification expiration (if mentioned, look for keywords like "expires on" or "valid until").
              * credentialId: Credential ID associated with the certification (if mentioned).
              * credentialUrl: URL for the certification credential (if mentioned).
          * generalInfo: Object with the following properties:
              * name: First name and Last name of the candidate.
              * email: Email of the candidate.
              * bio: Brief summary about the candidate (if mentioned in a section like "Summary" or "About Me").
              * currentCountry: Country of current residence (if mentioned, look for keywords like "location" or "address").
              * currentRegion: Region within the country of residence (if mentioned).
              * currentCity: City of current residence (if mentioned).
            `,
        },
        {
          role: 'user',
          content: `**Please use the following information to generate a compelling resume in HTML format that highlights the user's skills and experience:**
                  ${html}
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
