import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import swaggerUI from 'swagger-ui-express';

import routes from './routes';
import { getSwaggerDoc } from './utils/swaggerConfig';

const PORT = 3000;
const app = express();

app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));

app.use(helmet());
app.use(cors());

const options = {
  swaggerOptions: {
    authAction: {
      JWT: {
        name: 'JWT',
        schema: {
          type: 'apiKey',
          in: 'header',
          name: 'Authorization',
          description: '',
        },
        value: 'Bearer <JWT>',
      },
    },
  },
};

(async () => {
  const swagger = await getSwaggerDoc();
  app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swagger, options));
})();

app.use('/api/auth', routes.authRouter);
app.use('/api/roles', routes.roleRouter);
app.use('/api/users', routes.userRouter);
app.use('/api/skills', routes.skillRouter);
app.use('/api/survey', routes.surveyRouter);
app.use('/api/jobs', routes.jobRouter);
app.use('/api/resume', routes.resumeRouter);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.listen(PORT, () => {
  return console.log(`Express is listening at http://localhost:${PORT}`);
});

export default app;
