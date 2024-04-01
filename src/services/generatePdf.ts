import fs from 'fs';
import puppeteer from 'puppeteer';

export const generatePdf = async (html) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(html);
  const pdf = await page.pdf({ format: 'A4' });
  await browser.close();

  // Save the PDF file to disk
  const filename = `resume_${new Date().getTime()}.pdf`;
  const filePath = `./resumes/${filename}`;
  fs.writeFileSync(filePath, pdf);

  return filePath;
};
