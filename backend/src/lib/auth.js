import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { query } from './db.js';
import { sendSms } from './sms.js';

const SECRET = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in backend/.env');
  return process.env.JWT_SECRET;
};

export const signToken = (user, extra = {}, expiresIn = process.env.JWT_EXPIRES || '7d') =>
  jwt.sign({ sub: user.id, email: user.email, ...extra }, SECRET(), { expiresIn });

export const verifyToken = (token) => jwt.verify(token, SECRET());

export function requireAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in' });
  try {
    const p = verifyToken(token);
    if (p.stage) return res.status(401).json({ error: 'Please finish the OTP step' });
    req.user = p;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

const hashCode = (code) => crypto.createHash('sha256').update(code + SECRET()).digest('hex');

export const maskPhone = (p = '') => (p.length > 6 ? p.slice(0, 4) + '•••••' + p.slice(-3) : p);

/** Create a 6-digit code, store its hash, and send it by SMS. */
export async function issueOtp(user, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const minutes = Number(process.env.OTP_EXPIRES_MINUTES || 10);
  await query('UPDATE otp_codes SET used=1 WHERE user_id=? AND purpose=? AND used=0', [user.id, purpose]);
  await query(
    'INSERT INTO otp_codes (user_id,purpose,code_hash,expires_at) VALUES (?,?,?, UTC_TIMESTAMP() + INTERVAL ? MINUTE)',
    [user.id, purpose, hashCode(code), minutes]
  );
  const what = purpose === 'reset' ? 'password reset' : 'login';
  await sendSms(user.phone, `Your ${what} code is ${code}. It expires in ${minutes} minutes. Do not share it.`);
  return code;
}

/** Check a code. Returns true once, then the code is used up. */
export async function checkOtp(userId, purpose, code) {
  const [row] = await query(
    `SELECT * FROM otp_codes WHERE user_id=? AND purpose=? AND used=0 AND expires_at > UTC_TIMESTAMP()
     ORDER BY id DESC LIMIT 1`,
    [userId, purpose]
  );
  if (!row) return { ok: false, error: 'Code expired. Please request a new one.' };
  if (row.attempts >= 5) {
    await query('UPDATE otp_codes SET used=1 WHERE id=?', [row.id]);
    return { ok: false, error: 'Too many wrong tries. Please request a new code.' };
  }
  const a = Buffer.from(row.code_hash);
  const b = Buffer.from(hashCode(String(code || '').trim()));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    await query('UPDATE otp_codes SET attempts=attempts+1 WHERE id=?', [row.id]);
    return { ok: false, error: 'Wrong code. Please check and try again.' };
  }
  await query('UPDATE otp_codes SET used=1 WHERE id=?', [row.id]);
  return { ok: true };
}
