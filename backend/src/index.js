import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDb } from './lib/init-db.js';
import publicRoutes, { loadSettings } from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes, { UPLOAD_DIR } from './routes/admin.js';
import { normalize, cssVars, htmlAttrs } from '../../shared/appearance.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.resolve(__dirname, '../../frontend/dist');
const SITE_URL = (process.env.SITE_URL || 'http://localhost:5000').replace(/\/$/, '');
const app = express();

app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      'connect-src': ["'self'"],
      'script-src': ["'self'", "'unsafe-inline'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());
const origins = [SITE_URL, ...(process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)];
app.use(cors({ origin: (o, cb) => cb(null, !o || origins.includes(o)) }));
app.use(express.json({ limit: '1mb' }));

app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }));

// SEO helpers
app.get('/robots.txt', (_req, res) =>
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml\n`));
app.get('/sitemap.xml', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'about', 'services', 'work', 'awards', 'writing', 'acknowledgements', 'work-with-me'].map((p, i) => `  <url><loc>${SITE_URL}/${p}</loc><lastmod>${today}</lastmod><changefreq>${i ? 'monthly' : 'weekly'}</changefreq><priority>${i ? '0.8' : '1.0'}</priority></url>`).join('\n')}
</urlset>`);
});

// Serve the built React site (npm run build in /frontend)
if (fs.existsSync(FRONTEND_DIST)) {
  // Re-read index.html only when a new build replaces it
  let tpl = { mtime: 0, html: '' };
  const template = () => {
    const f = path.join(FRONTEND_DIST, 'index.html');
    const m = fs.statSync(f).mtimeMs;
    if (m !== tpl.mtime) tpl = { mtime: m, html: fs.readFileSync(f, 'utf8') };
    return tpl.html;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  app.use(express.static(FRONTEND_DIST, {
    index: false,
    setHeaders: (res, p) => res.setHeader('Cache-Control', p.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'public, max-age=300'),
  }));
  // The page is sent with the real name/description already in it, so Google and
  // WhatsApp/Facebook previews show correct text even before JavaScript runs.
  // Missing files get a real 404 (never the HTML page)
  app.get(/^\/(assets|icons)\//, (_req, res) => res.status(404).end());
  app.get(/^(?!\/api\/).*/, async (_req, res) => {
    let html = template().replaceAll('https://patrickonly.netlify.app', SITE_URL);
    try {
      const s = await loadSettings();
      // Paint the chosen colours, corners and font before the page loads (no flash)
      const look = normalize(s.appearance);
      const vars = Object.entries(cssVars(look)).map(([k, v]) => `${k}:${v}`).join(';');
      const attrs = Object.entries(htmlAttrs(look)).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
      html = html
        .replace('<html lang="en">', `<html lang="en" ${attrs}>`)
        .replace('<head>', `<head><script>window.__APPEARANCE__=${JSON.stringify(look).replace(/</g, '\\u003c')};window.__PROFILE__=${JSON.stringify({ avatar_url: s.avatar_url || '', full_name: s.full_name || '', short_name: s.short_name || '' }).replace(/</g, '\\u003c')}</script><style id="appearance">html:root{${esc(vars).replace(/&quot;/g, '"')}}</style>`);
      // Browser tab icon: the uploaded favicon, else the profile photo, else the built-in one
      const icon = s.favicon_url || s.avatar_url;
      if (icon) {
        html = html
          .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${esc(icon)}" />`)
          .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${esc(icon)}" />`);
      }
      if (s.seo_description) html = html.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(s.seo_description)}"`);
    } catch { /* database offline: send page as built */ }
    res.set('Cache-Control', 'no-cache').type('html').send(html);
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

const PORT = Number(process.env.PORT || 5000);
initDb()
  .then(() => app.listen(PORT, () => console.log(`✔ Server running on http://localhost:${PORT}`)))
  .catch((e) => {
    console.error('✖ Could not connect to MySQL:', e.message, '\n  Check DB_HOST, DB_USER, DB_PASSWORD and DB_NAME in backend/.env');
    process.exit(1);
  });
