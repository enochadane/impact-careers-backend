import S3 from 'aws-sdk/clients/s3';
import puppeteer from 'puppeteer';

const s3 = new S3({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  region: process.env.AWS_REGION,
});

export const generatePdf = async (html, candidateId) => {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disabled-setupid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setContent(html);
  const pdf = await page.pdf({ format: 'A4' });
  await browser.close();

  const filename = `resume_${new Date().getTime()}.pdf`;

  try {
    const uploadParams = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `resumes/${candidateId}/${filename}`,
      Body: pdf,
    };

    const data = await s3.upload(uploadParams).promise();
    return data.Location;
  } catch (error) {
    console.error('Error uploading PDF to S3:', error);
    throw error;
  }
};
