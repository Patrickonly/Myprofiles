// Move your content from one database to another (e.g. your computer → your host).
//
//   npm run db:export   saves everything in the database to backend/data/snapshot.json
//   npm run migrate     creates/updates the tables, then loads snapshot.json (if present)
//
// The snapshot holds your content, settings, messages and the admin login (password
// is stored hashed). Copy backend/uploads together with it: photos live there.
// migrate replaces the content on the target only when the snapshot is new; running it
// again with the same snapshot does nothing, so edits made on the host are kept.
// Use `npm run migrate -- --force` to load the same snapshot again.
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, query } from './db.js';
import { initDb } from './init-db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SNAPSHOT_FILE = path.resolve(__dirname, '../../data/snapshot.json');
const MARK_KEY = 'snapshot_imported';

// Parents before children; otp_codes are short-lived and never copied
export const TABLES = [
  'users', 'settings', 'services', 'skills', 'designs', 'projects', 'journey', 'mentors',
  'work_categories', 'posts', 'milestones', 'partners', 'messages',
];

export async function exportData(file = SNAPSHOT_FILE) {
  const tables = {};
  for (const t of TABLES) {
    // dateStrings keeps DATETIME values exactly as stored (no time-zone shifts)
    const [rows] = await pool.query({ sql: `SELECT * FROM \`${t}\` ORDER BY 1`, dateStrings: true });
    tables[t] = t === 'settings' ? rows.filter((r) => r.k !== MARK_KEY) : rows;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ format: 1, exported_at: new Date().toISOString(), tables }, null, 1));
  return Object.fromEntries(Object.entries(tables).map(([t, r]) => [t, r.length]));
}

async function columnsOf(conn, table) {
  const [rows] = await conn.query(
    'SELECT COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', [table]);
  return new Set(rows.map((r) => r.c));
}

/** Replaces the content of the database with the snapshot, in one transaction. */
export async function importData(file = SNAPSHOT_FILE, { force = false } = {}) {
  const raw = fs.readFileSync(file, 'utf8');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  const snap = JSON.parse(raw);
  if (snap.format !== 1 || !snap.tables) throw new Error(`${file} is not a snapshot made by npm run db:export`);

  const [mark] = await query('SELECT v FROM settings WHERE k = ?', [MARK_KEY]);
  if (!force && mark && JSON.parse(mark.v) === hash) return null; // already loaded

  const conn = await pool.getConnection();
  const counts = {};
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.beginTransaction();
    await conn.query('DELETE FROM otp_codes');
    for (const t of TABLES) {
      const rows = snap.tables[t];
      if (!Array.isArray(rows)) continue; // table not in this snapshot: leave it as it is
      const have = await columnsOf(conn, t);
      await conn.query(`DELETE FROM \`${t}\``);
      for (const r of rows) {
        const cols = Object.keys(r).filter((c) => have.has(c)); // skip columns the target does not have
        if (!cols.length) continue;
        await conn.query(
          `INSERT INTO \`${t}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
          cols.map((c) => r[c]));
      }
      counts[t] = rows.length;
    }
    await conn.query('INSERT INTO settings (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [MARK_KEY, JSON.stringify(hash)]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    await conn.query('SET FOREIGN_KEY_CHECKS = 1').catch(() => {});
    conn.release();
  }
  return counts;
}

const show = (c) => Object.entries(c).map(([t, n]) => `${t}: ${n}`).join(', ');

// node src/lib/data-transfer.js export | migrate [--force]
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ...flags] = process.argv.slice(2);
  (async () => {
    if (cmd === 'export') {
      const c = await exportData();
      console.log(`✔ Saved to ${path.relative(process.cwd(), SNAPSHOT_FILE)} (${show(c)})`);
      console.log('  Upload it to your host together with backend/uploads, then run: npm run migrate');
    } else if (cmd === 'migrate') {
      await initDb();
      console.log('✔ Tables ready');
      if (!fs.existsSync(SNAPSHOT_FILE)) {
        console.log(`  No ${path.relative(process.cwd(), SNAPSHOT_FILE)} found: starting content only. Run npm run db:export on your computer first to bring your data.`);
      } else {
        const c = await importData(SNAPSHOT_FILE, { force: flags.includes('--force') });
        console.log(c ? `✔ Your data was loaded (${show(c)})` : '✔ This snapshot was already loaded; nothing changed (add -- --force to load it again)');
      }
    } else {
      console.log('Usage: node src/lib/data-transfer.js export | migrate [--force]');
      process.exitCode = 1;
    }
  })()
    .catch((e) => { console.error('✖', e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
