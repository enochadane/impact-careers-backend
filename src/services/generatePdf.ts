import fs from 'fs';
import puppeteer from 'puppeteer';

export const generatePdf = async (html, candidateId) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(html);
  const pdf = await page.pdf({ format: 'A4' });
  await browser.close();

  const filename = `resume_${new Date().getTime()}.pdf`;
  const filePath = `./resumes/${candidateId}/${filename}`;
  fs.writeFileSync(filePath, pdf);

  return filePath;
};
