import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { registerAuthRoutes } from './auth.js';
import { registerApiRoutes } from './routes.js';

export function createApp(): express.Express {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  registerAuthRoutes(app);
  registerApiRoutes(app);

  // Serve built frontend in production / standalone mode
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { dotfiles: 'allow', index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
