import fs from 'fs';

export const base64ToPdf = (base64String, outputFilePath) => {
  // Remove header from base64 string if present
  const base64Data = base64String.replace(/^data:application\/pdf;base64,/, '');

  // Convert base64 to binary data
  const binaryData = Buffer.from(base64Data, 'base64');

  // Write binary data to file
  fs.writeFileSync(outputFilePath, binaryData);

  console.log('PDF file saved:', outputFilePath);
};

// Example usage
const base64String = 'your-base64-encoded-string-here';
const outputFilePath = 'output.pdf';

base64ToPdf(base64String, outputFilePath);
