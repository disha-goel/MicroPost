import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import { errorHandler } from './middleware/errorHandler';
import { neonAuth } from './middleware/neonAuth';
import messageRouter from './routes/messages';
import reactionRouter from './routes/reactions';
import userRouter from './routes/users';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(neonAuth);

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'microText-backend' });
});

app.use('/api/users', userRouter);
app.use('/api/messages', messageRouter);
app.use('/api/reactions', reactionRouter);

app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`microText backend listening on http://localhost:${port}`);
});
