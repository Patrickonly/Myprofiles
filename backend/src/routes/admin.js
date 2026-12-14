import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { loadSettings } from './public.js';

const r = Router();
r.use(requireAuth);

// ── Dashboard numbers ──
r.get('/stats', async (_req, res, next) => {
  try {
    const one = async (sql) => (await query(sql))[0].n;
    res.json({
      services: await one('SELECT COUNT(*) n FROM services'),
      skills: await one('SELECT COUNT(*) n FROM skills'),
      projects: await one('SELECT COUNT(*) n FROM projects'),
      designs: await one('SELECT COUNT(*) n FROM designs'),
      categories: await one('SELECT COUNT(*) n FROM work_categories'),
      posts: await one('SELECT COUNT(*) n FROM posts'),
      milestones: await one('SELECT COUNT(*) n FROM milestones'),
      partners: await one('SELECT COUNT(*) n FROM partners'),
      messages: await one('SELECT COUNT(*) n FROM messages'),
      unread: await one('SELECT COUNT(*) n FROM messages WHERE is_read=0'),
    });
  } catch (e) { next(e); }
});

// ── Profile settings ──
r.get('/settings', async (_req, res, next) => { try { res.json(await loadSettings()); } catch (e) { next(e); } });
r.put('/settings', async (req, res, next) => {
  try {
    for (const [k, v] of Object.entries(req.body || {})) {
      if (!/^[a-z_]{2,60}$/.test(k)) continue;
      await query('INSERT INTO settings (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [k, JSON.stringify(v)]);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Lists: services, skills, designs, projects ──
const RESOURCES = {
  services: ['title', 'description', 'icon', 'visible', 'sort_order', 'i18n'],
  skills: ['category', 'name', 'visible', 'sort_order', 'i18n'],
  designs: ['title', 'description', 'image_url', 'category_id', 'visible', 'sort_order', 'i18n'],
  projects: ['title', 'description', 'url', 'link_enabled', 'image_url', 'tags', 'category_id', 'visible', 'sort_order', 'i18n'],
  work_categories: ['name', 'kind', 'description', 'enabled', 'sort_order', 'i18n'],
  journey: ['year_label', 'title', 'description', 'visible', 'sort_order', 'i18n'],
  mentors: ['name', 'role', 'note', 'photo_url', 'link', 'group_key', 'subtitle', 'story', 'visible', 'sort_order', 'i18n'],
  posts: ['slug', 'title', 'series', 'excerpt', 'body', 'cover_url', 'published_on', 'read_min', 'featured', 'visible', 'sort_order', 'i18n'],
  milestones: ['kind', 'title', 'org', 'date_label', 'result', 'summary', 'story', 'image_url', 'gallery', 'link', 'visible', 'sort_order', 'i18n'],
  partners: ['name', 'logo_url', 'url', 'note', 'visible', 'sort_order', 'i18n'],
};
const pick = (body, fields) => fields.filter((f) => f in (body || {})).map((f) => [f,
  f === 'sort_order' || f === 'read_min' ? Number(body[f]) || 0
    : f === 'visible' || f === 'enabled' || f === 'featured' || f === 'link_enabled' ? (body[f] === false || body[f] === 0 || body[f] === '0' ? 0 : 1)
      : f === 'category_id' ? (Number(body[f]) || null)
        : f === 'kind' ? String(body[f] || '').replace(/[^a-z_]/g, '').slice(0, 20) || 'systems'
          : f === 'group_key' ? (['built_with', 'mentorship', 'recognition'].includes(body[f]) ? body[f] : 'mentorship')
            : f === 'slug' ? (String(body[f] || body.title || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150) || `post-${Date.now()}`)
          : f === 'i18n' ? (body[f] && typeof body[f] === 'object' ? JSON.stringify(body[f]) : body[f] || null)
            : body[f]]);

r.param('resource', (req, res, next, name) => (RESOURCES[name] ? next() : res.status(404).json({ error: 'Not found' })));

r.get('/list/:resource', async (req, res, next) => {
  try {
    const rows = await query(`SELECT * FROM ${req.params.resource} ORDER BY sort_order,id`);
    res.json(rows.map((r) => { let i18n = {}; try { i18n = r.i18n ? JSON.parse(r.i18n) : {}; } catch { /* keep empty */ } return { ...r, i18n }; }));
  } catch (e) { next(e); }
});
r.post('/list/:resource', async (req, res, next) => {
  try {
    const fields = pick(req.body, RESOURCES[req.params.resource]);
    if (!fields.length) return res.status(400).json({ error: 'Nothing to save' });
    const out = await query(`INSERT INTO ${req.params.resource} (${fields.map((f) => f[0]).join(',')}) VALUES (${fields.map(() => '?').join(',')})`, fields.map((f) => f[1]));
    res.json({ id: out.insertId });
  } catch (e) { next(e); }
});
r.put('/list/:resource/:id', async (req, res, next) => {
  try {
    const fields = pick(req.body, RESOURCES[req.params.resource]);
    if (!fields.length) return res.status(400).json({ error: 'Nothing to save' });
    await query(`UPDATE ${req.params.resource} SET ${fields.map((f) => f[0] + '=?').join(',')} WHERE id=?`, [...fields.map((f) => f[1]), req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});
r.delete('/list/:resource/:id', async (req, res, next) => {
  try {
    // Deleting a work category also deletes the items inside it
    if (req.params.resource === 'work_categories') {
      await query('DELETE FROM projects WHERE category_id=?', [req.params.id]);
      await query('DELETE FROM designs WHERE category_id=?', [req.params.id]);
    }
    await query(`DELETE FROM ${req.params.resource} WHERE id=?`, [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Save a new order after dragging / moving items: [{ id, sort_order }]
r.put('/order/:resource', async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : [];
    for (const it of list) await query(`UPDATE ${req.params.resource} SET sort_order=? WHERE id=?`, [Number(it.sort_order) || 0, Number(it.id)]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Messages from the contact form ──
r.get('/messages', async (_req, res, next) => {
  try { res.json(await query('SELECT * FROM messages ORDER BY id DESC LIMIT 500')); } catch (e) { next(e); }
});
r.patch('/messages/:id', async (req, res, next) => {
  try { await query('UPDATE messages SET is_read=? WHERE id=?', [req.body?.is_read ? 1 : 0, req.params.id]); res.json({ ok: true }); } catch (e) { next(e); }
});
r.delete('/messages/:id', async (req, res, next) => {
  try { await query('DELETE FROM messages WHERE id=?', [req.params.id]); res.json({ ok: true }); } catch (e) { next(e); }
});

// ── Image upload (logo, photo, designs, project screenshots) ──
export const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(png|jpe?g|webp|gif|svg\+xml)$/.test(file.mimetype)),
});
r.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose an image (PNG, JPG, WEBP, GIF or SVG, up to 6 MB).' });

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return res.status(503).json({ error: 'Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env.' });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'portfolio';
  const signature = crypto.createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`)
    .digest('hex');
  const form = new FormData();
  form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);
  form.append('api_key', CLOUDINARY_API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) {
    console.error('Cloudinary image upload failed:', result.error?.message || response.status);
    return res.status(502).json({ error: 'Cloudinary could not store this image. Please try again.' });
  }

  res.json({ url: result.secure_url });
});

export default r;
