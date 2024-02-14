import express from 'express';
import helmet from 'helmet';

import routes from './routes';
import middlewares from './middlewares';

const PORT = 3000;
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(helmet());

app.options('*', middlewares.corsHandler);

app.use('/api/auth', routes.authRouter);
app.use('/api/roles', routes.roleRouter);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.listen(PORT, () => {
  return console.log(`Express is listening at http://localhost:${PORT}`);
});

export default app;
