import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import LRU from 'tiny-lru';

import { registerHealthRoute } from './routes/health.js';
import { registerQuestionRoutes } from './routes/questions.js';

const rateLimiter = LRU(1000);

const mutationMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
      credentials: false
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('tiny'));

  app.use((req, res, next) => {
    if (!mutationMethods.has(req.method.toUpperCase())) {
      next();
      return;
    }

    const key = `${req.ip}:${req.method}`;
    const hit = rateLimiter.get(key) ?? { count: 0, timestamp: Date.now() };
    if (Date.now() - hit.timestamp > 60_000) {
      rateLimiter.set(key, { count: 1, timestamp: Date.now() });
      next();
      return;
    }

    if (hit.count > 100) {
      res.status(429).json({ error: { message: 'Too many requests' } });
      return;
    }

    rateLimiter.set(key, { count: hit.count + 1, timestamp: hit.timestamp });
    next();
  });

  const router = express.Router();
  registerHealthRoute(router);
  registerQuestionRoutes(router);

  app.use('/api', router);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: { message: 'Unexpected error' } });
  });

  return app;
};
