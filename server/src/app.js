import express from 'express';
import cors from 'cors';
import { createAuthRouter } from './authRoutes.js';
import { errorHandler, notFound } from './errors.js';
import { createManagementRouter } from './managementRoutes.js';

export function createApp({ clientUrl, jwtSecret, managementStore }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: clientUrl }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'du-indoor-navigator-api' });
  });
  app.use('/api/auth', createAuthRouter(jwtSecret));
  app.use('/api/buildings', createManagementRouter(jwtSecret, managementStore));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
