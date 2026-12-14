import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { query } from '../lib/db.js';
import { sendMail } from '../lib/mail.js';

const r = Router();

export async function loadSettings() {
  const rows = await query('SELECT k,v FROM settings');
  const out = {};
  for (const { k, v } of rows) {
    try { out[k] = JSON.parse(v); } catch { out[k] = v; }
  }
  return out;
}

const parseI18n = (rows) => rows.map((r) => {
  let i18n = null;
  try { i18n = r.i18n ? JSON.parse(r.i18n) : null; } catch { /* ignore broken JSON */ }
  return { ...r, i18n };
});

export async function loadPortfolio() {
  const [profile, services, skills, designs, projects, journey, mentors, categories, posts, milestones, partners] = await Promise.all([
    loadSettings(),
    query('SELECT id,title,description,icon,i18n FROM services WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,category,name,i18n FROM skills WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,title,description,image_url,category_id,i18n FROM designs WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,title,description,url,link_enabled,image_url,tags,category_id,i18n FROM projects WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,year_label,title,description,i18n FROM journey WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,name,role,note,photo_url,link,group_key,subtitle,story,i18n FROM mentors WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,name,kind,description,i18n FROM work_categories WHERE enabled=1 ORDER BY sort_order,id'),
    query('SELECT id,slug,title,series,excerpt,body,cover_url,published_on,read_min,featured,i18n FROM posts WHERE visible=1 ORDER BY published_on DESC,sort_order,id'),
    query('SELECT id,kind,title,org,date_label,result,summary,story,image_url,gallery,link,i18n FROM milestones WHERE visible=1 ORDER BY sort_order,id'),
    query('SELECT id,name,logo_url,url,note,i18n FROM partners WHERE visible=1 ORDER BY sort_order,id'),
  ]);
  return {
    profile, services: parseI18n(services), skills: parseI18n(skills), designs: parseI18n(designs),
    projects: parseI18n(projects), journey: parseI18n(journey), mentors: parseI18n(mentors),
    categories: parseI18n(categories), posts: parseI18n(posts), milestones: parseI18n(milestones), partners: parseI18n(partners),
  };
}

// Everything the public site needs, in one fast request (cached briefly by browsers/CDN)
r.get('/portfolio', async (_req, res, next) => {
  try {
    // Always check for changes, so edits in the admin show at once (an ETag keeps repeat visits light)
    res.set('Cache-Control', 'no-cache');
    res.json(await loadPortfolio());
  } catch (e) { next(e); }
});

const contactLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });

r.post('/contact', contactLimit, async (req, res, next) => {
  try {
    const { name, email, phone, subject, message, website } = req.body || {};
    if (website) return res.json({ ok: true }); // honeypot field for bots
    if (!name?.trim() || !message?.trim()) return res.status(400).json({ error: 'Please add your name and a message.' });
    if (!email?.trim() && !phone?.trim()) return res.status(400).json({ error: 'Please add your email or phone so I can reply.' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'That email address looks wrong.' });
    const contact = {
      name: name.trim().slice(0, 120),
      email: email?.trim().slice(0, 190) || null,
      phone: phone?.trim().slice(0, 40) || null,
      subject: subject?.trim().slice(0, 200) || null,
      message: message.trim().slice(0, 5000),
    };
    await query('INSERT INTO messages (name,email,phone,subject,message) VALUES (?,?,?,?,?)', [
      contact.name, contact.email, contact.phone, contact.subject, contact.message,
    ]);

    let notificationSent = false;
    try {
      const profile = await loadSettings();
      const recipient = profile.company_email || profile.email;
      const subjectLine = (contact.subject || 'New website message').replace(/[\r\n]+/g, ' ');
      await sendMail({
        to: recipient,
        subject: `New portfolio contact: ${subjectLine}`,
        replyTo: contact.email,
        text: [
          `Name: ${contact.name}`,
          `Email: ${contact.email || 'Not provided'}`,
          `Phone: ${contact.phone || 'Not provided'}`,
          `Subject: ${contact.subject || 'Not provided'}`,
          '',
          contact.message,
        ].join('\n'),
      });
      notificationSent = true;
    } catch (error) {
      console.error('Contact message was saved, but its email notification failed:', error.message);
    }
    res.json({ ok: true, notificationSent });
  } catch (e) { next(e); }
});

export default r;
