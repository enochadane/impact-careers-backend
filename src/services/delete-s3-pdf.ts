import S3 from 'aws-sdk/clients/s3';

const s3 = new S3({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  region: process.env.AWS_REGION,
});

export const deletePdfFromS3 = (oldPdfPath: string) => {
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: oldPdfPath.replace(
      `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/`,
      '',
    ),
  };

  s3.deleteObject(params, (err, data) => {
    if (err) {
      console.error('Error deleting PDF file from S3:', err);
    } else {
      console.log('PDF file deleted successfully from S3:', data);
    }
  });
};
