import cors from 'cors';

const options = {
  origin: '*',
  optionsSuccessStatus: 200,
  // we have to make the credential to true in frontend as well
  credentials: true,
};

const corsHandler = cors(options);

export default corsHandler;
