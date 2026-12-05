import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db, initSchema, UPLOADS_DIR } from './server/db';
import { runSeed } from './server/seed';
import { createApiRouter } from './server/routes';

dotenv.config();

async function startServer() {
  initSchema();
  await runSeed();

  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);

  // HTTP Security Headers (§7.6)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Serve user uploaded media safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.svg')) {
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
        }
      },
    }),
  );

  // SEO endpoints (§7.8)
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /404\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const families = db
      .prepare('SELECT slug, updated_at FROM famille_service WHERE deleted_at IS NULL AND publie = 1')
      .all() as Array<{ slug: string; updated_at: string }>;
    const subs = db
      .prepare(
        `SELECT s.slug, f.slug as fslug, s.updated_at
         FROM sous_service s
         JOIN famille_service f ON f.id = s.famille_id
         WHERE s.deleted_at IS NULL AND s.publie = 1 AND f.deleted_at IS NULL AND f.publie = 1`,
      )
      .all() as Array<{ slug: string; fslug: string; updated_at: string }>;

    const staticUrls = ['/', '/a-propos', '/services', '/galerie', '/contact', '/mentions-legales'];
    const entries = [
      ...staticUrls.map((u) => `<url><loc>${baseUrl}${u}</loc></url>`),
      ...families.map((f) => `<url><loc>${baseUrl}/services/${f.slug}</loc><lastmod>${f.updated_at}</lastmod></url>`),
      ...subs.map(
        (s) =>
          `<url><loc>${baseUrl}/services/${s.fslug}/${s.slug}</loc><lastmod>${s.updated_at}</lastmod></url>`,
      ),
    ];

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`,
      );
  });

  // API Router
  app.use('/api', createApiRouter());

  // Error handler for API / Multer
  app.use(
    (
      err: Error & { code?: string },
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (res.headersSent) return next(err);
      if (err?.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'Le fichier dépasse la taille maximale autorisée.' });
        return;
      }
      res.status(500).json({ error: 'Une erreur serveur est survenue.' });
    },
  );

  // Vite dev middleware or static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Agence CONCAM full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
