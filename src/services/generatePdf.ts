import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';

export const generatePdf = async (html, candidateId) => {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disabled-setupid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setContent(html);
  const pdf = await page.pdf({ format: 'A4' });
  await browser.close();

  const filename = `resume_${new Date().getTime()}.pdf`;
  const directoryPath = `./resumes/${candidateId}`;
  const filePath = path.join(directoryPath, filename);

  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }

  fs.writeFileSync(filePath, pdf);

  return filePath;
};
