// Creates the tables (if missing) and fills an empty database with starting content.
// Runs automatically when the server starts; can also be run alone: npm run db:init
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { pool, query } from './db.js';
import * as seed from './seed-data.js';
import { settingsI18n, rowI18n } from '../../../shared/content-i18n.js';

const I18N_TABLES = ['services', 'skills', 'designs', 'projects', 'journey', 'mentors'];

async function addColumnIfMissing(table, column, type) {
  const [{ n }] = await query(
    'SELECT COUNT(*) n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?', [table, column]);
  if (!n) await query(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    last_login_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS otp_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    purpose VARCHAR(20) NOT NULL,
    code_hash CHAR(64) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    used TINYINT(1) NOT NULL DEFAULT 0,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX (user_id, purpose),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS settings (
    k VARCHAR(60) PRIMARY KEY,
    v TEXT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    icon VARCHAR(40) DEFAULT 'code',
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS designs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    url VARCHAR(500),
    link_enabled TINYINT(1) NOT NULL DEFAULT 1,
    image_url VARCHAR(500),
    tags VARCHAR(255),
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS journey (
    id INT AUTO_INCREMENT PRIMARY KEY,
    year_label VARCHAR(40) NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS mentors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(120),
    note TEXT,
    photo_url VARCHAR(500),
    link VARCHAR(500),
    sort_order INT DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS work_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    kind VARCHAR(20) NOT NULL DEFAULT 'systems',
    description VARCHAR(255),
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT DEFAULT 0,
    i18n TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(160) NOT NULL,
    title VARCHAR(200) NOT NULL,
    series VARCHAR(80),
    excerpt TEXT,
    body MEDIUMTEXT,
    cover_url VARCHAR(500),
    published_on VARCHAR(20),
    read_min INT DEFAULT 2,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    visible TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT DEFAULT 0,
    i18n TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS milestones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kind VARCHAR(20) NOT NULL DEFAULT 'award',
    title VARCHAR(200) NOT NULL,
    org VARCHAR(200),
    date_label VARCHAR(60),
    result VARCHAR(160),
    summary TEXT,
    story TEXT,
    image_url VARCHAR(500),
    gallery TEXT,
    link VARCHAR(500),
    visible TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT DEFAULT 0,
    i18n TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS partners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    logo_url VARCHAR(500),
    url VARCHAR(500),
    note VARCHAR(255),
    visible TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT DEFAULT 0,
    i18n TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190),
    phone VARCHAR(40),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

export async function initDb({ log = console.log } = {}) {
  for (const sql of SCHEMA) await query(sql);

  // Default admin (only when there is no user yet)
  const [{ n: users }] = await query('SELECT COUNT(*) n FROM users');
  if (!users) {
    const adminName = process.env.ADMIN_NAME?.trim();
    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminPhone = process.env.ADMIN_PHONE?.trim();
    const otpOnLogin = process.env.OTP_ON_LOGIN === 'true';
    if (!adminName || !adminEmail || !adminPassword || (otpOnLogin && !adminPhone)) {
      throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before initializing an empty database; ADMIN_PHONE is also required when OTP_ON_LOGIN=true.');
    }
    const hash = await bcrypt.hash(adminPassword, 12);
    await query('INSERT INTO users (name,email,phone,password_hash) VALUES (?,?,?,?)', [
      adminName,
      adminEmail.toLowerCase(),
      adminPhone || null,
      hash,
    ]);
    log('✔ Initial admin created');
  }

  // Settings: add any missing keys without overwriting edits
  for (const [k, v] of Object.entries(seed.settings)) {
    await query('INSERT IGNORE INTO settings (k,v) VALUES (?,?)', [k, JSON.stringify(v)]);
  }

  const empty = async (t) => (await query(`SELECT COUNT(*) n FROM ${t}`))[0].n === 0;
  if (await empty('services'))
    for (const [i, [title, description, icon]] of seed.services.entries())
      await query('INSERT INTO services (title,description,icon,sort_order) VALUES (?,?,?,?)', [title, description, icon, i]);
  if (await empty('skills')) {
    let i = 0;
    for (const [cat, list] of Object.entries(seed.skills))
      for (const name of list) await query('INSERT INTO skills (category,name,sort_order) VALUES (?,?,?)', [cat, name, i++]);
  }
  if (await empty('designs'))
    for (const [i, [title, description, image_url]] of seed.designs.entries())
      await query('INSERT INTO designs (title,description,image_url,sort_order) VALUES (?,?,?,?)', [title, description, image_url, i]);
  if (await empty('projects'))
    for (const [i, [title, description, url, tags]] of seed.projects.entries())
      await query('INSERT INTO projects (title,description,url,tags,sort_order) VALUES (?,?,?,?,?)', [title, description, url, tags, i]);

  if (await empty('journey'))
    for (const [i, [year_label, title, description]] of seed.journey.entries())
      await query('INSERT INTO journey (year_label,title,description,sort_order) VALUES (?,?,?,?)', [year_label, title, description, i]);
  if (await empty('mentors'))
    for (const [i, [name, role, note]] of seed.mentors.entries())
      await query('INSERT INTO mentors (name,role,note,sort_order) VALUES (?,?,?,?)', [name, role, note, i]);

  // Translations (French, Kinyarwanda, Kiswahili): add the column, then fill
  // any row that has none yet by matching its English title or name.
  for (const t of I18N_TABLES) {
    await addColumnIfMissing(t, 'i18n', 'TEXT NULL');
    const rows = await query(`SELECT * FROM ${t} WHERE i18n IS NULL OR i18n = ''`);
    for (const r of rows) {
      const tr = rowI18n(t, r);
      if (tr) await query(`UPDATE ${t} SET i18n=? WHERE id=?`, [JSON.stringify(tr), r.id]);
    }
  }
  await query('INSERT IGNORE INTO settings (k,v) VALUES (?,?)', ['translations', JSON.stringify(settingsI18n)]);
  // Add translations for new profile fields (e.g. the home headline) without touching edited ones
  {
    const [row] = await query("SELECT v FROM settings WHERE k='translations'");
    let tr = {}; try { tr = JSON.parse(row?.v || '{}') || {}; } catch { /* keep empty */ }
    let changed = false;
    for (const [l, fields] of Object.entries(settingsI18n)) {
      for (const [k, v] of Object.entries(fields)) if (tr[l] && !(k in tr[l])) { tr[l][k] = v; changed = true; }
    }
    if (changed) await query("UPDATE settings SET v=? WHERE k='translations'", [JSON.stringify(tr)]);
  }

  // Work categories (tabs on the Work page, e.g. "Web & systems", "Graphic design").
  // Each project / design belongs to one. Items can also be hidden one by one.
  // Second email that can also be used to sign in (e.g. the company address)
  await addColumnIfMissing('users', 'alt_email', 'VARCHAR(190) NULL UNIQUE');
  await addColumnIfMissing('projects', 'link_enabled', 'TINYINT(1) NOT NULL DEFAULT 1');
  await addColumnIfMissing('projects', 'category_id', 'INT NULL');
  await addColumnIfMissing('designs', 'category_id', 'INT NULL');
  for (const t of ['projects', 'designs', 'services', 'skills', 'journey', 'mentors']) await addColumnIfMissing(t, 'visible', 'TINYINT(1) NOT NULL DEFAULT 1');
  if (await empty('work_categories')) {
    const ids = {};
    for (const [i, c] of seed.workCategories.entries()) {
      const out = await query('INSERT INTO work_categories (name,kind,description,enabled,sort_order,i18n) VALUES (?,?,?,?,?,?)',
        [c.name, c.kind, c.description, 1, i, JSON.stringify(c.i18n)]);
      ids[c.kind] ??= out.insertId;
    }
    // Put existing items in the first category of their kind
    await query('UPDATE projects SET category_id=? WHERE category_id IS NULL', [ids.systems]);
    await query('UPDATE designs SET category_id=? WHERE category_id IS NULL', [ids.gallery]);
    log('✔ Work categories created');
  }

  // Acknowledgements: mentors become people in three groups
  // (built_with: teammates, mentorship: mentors and teachers, recognition: people who trusted me)
  await addColumnIfMissing('mentors', 'group_key', "VARCHAR(20) NOT NULL DEFAULT 'mentorship'");
  await addColumnIfMissing('mentors', 'subtitle', 'VARCHAR(200) NULL');
  await addColumnIfMissing('mentors', 'story', 'TEXT NULL');

  // Writing, awards & education, partners
  if (await empty('posts'))
    for (const [i, x] of seed.posts.entries())
      await query('INSERT INTO posts (slug,title,series,excerpt,body,published_on,read_min,featured,sort_order) VALUES (?,?,?,?,?,?,?,?,?)',
        [x.slug, x.title, x.series, x.excerpt, x.body, x.published_on, x.read_min, x.featured, i]);
  if (await empty('milestones'))
    for (const [i, x] of seed.milestones.entries())
      await query('INSERT INTO milestones (kind,title,org,date_label,result,summary,story,sort_order) VALUES (?,?,?,?,?,?,?,?)',
        [x.kind, x.title, x.org, x.date_label, x.result, x.summary, x.story, i]);
  if (await empty('partners'))
    for (const [i, x] of seed.partners.entries())
      await query('INSERT INTO partners (name,url,note,sort_order) VALUES (?,?,?,?)', [x.name, x.url, x.note, i]);

  // Housekeeping: old OTP codes
  await query('DELETE FROM otp_codes WHERE expires_at < (UTC_TIMESTAMP() - INTERVAL 1 DAY)');
}

// Allow: node src/lib/init-db.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  initDb()
    .then(() => { console.log('✔ Database ready'); return pool.end(); })
    .catch((e) => { console.error('✖', e.message); process.exit(1); });
}
