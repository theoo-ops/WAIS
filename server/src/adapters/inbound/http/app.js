import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { HttpError, errorMapper } from './errors.js';
import { apiRoutes } from './routes.js';

/**
 * The Express 5 inbound adapter. Knows the use cases (the core's inbound API) and nothing about Postgres.
 * @param {{ useCases: ReturnType<import('@wais/core').createUseCases>, corsOrigins: string[],
 *           health?: () => Promise<Record<string, string>>, log?: Pick<Console, 'error'> }} options
 */
export function createApp({ useCases, corsOrigins, health = async () => ({}), log = console }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', false);
  app.use(helmet());
  app.use(cors({
    origin: (origin, done) => done(null, !origin || corsOrigins.includes(origin)), // no Origin: curl, same-origin
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }));
  // sendBeacon may post text/plain; parse JSON whatever the declared type, but keep bodies small.
  app.use(express.json({ limit: '32kb', type: () => true }));
  app.use('/api', apiRoutes(useCases, { health }));
  app.use((req, _res, next) => next(new HttpError(404, 'NOT_FOUND', 'No such route')));
  app.use(errorMapper(log));
  return app;
}
