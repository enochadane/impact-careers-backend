import pdfParse from 'pdf-parse';

export const extractTextFromPDF = async (base64String) => {
  try {
    const buffer = Buffer.from(base64String, 'base64');
    const data = await pdfParse(buffer);
    console.log('data: ', data);
    return data.text;
  } catch (error) {
    console.log('Error: ', error);
  }
};
