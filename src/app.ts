import express from 'express';
import routes from './routes';

const PORT = 3000;
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/api/auth', routes.authRouter);

app.listen(PORT, () => {
  return console.log(`Express is listening at http://localhost:${PORT}`);
});
