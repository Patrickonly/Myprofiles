import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { query } from '../lib/db.js';
import { signToken, verifyToken, requireAuth, issueOtp, checkOtp, maskPhone } from '../lib/auth.js';
import { smsConfigured } from '../lib/sms.js';

const r = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait 15 minutes.' } });
r.use(limiter);

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, alt_email: u.alt_email || '', phone: u.phone, role: u.role });
// While testing without an SMS API, show the code on screen (never in production).
const devCode = (code) => (!smsConfigured() && process.env.NODE_ENV !== 'production' ? { devCode: code } : {});
// Either the main login email or the second one signs in to the same account
const findByEmail = async (email) => {
  const e = String(email || '').trim().toLowerCase();
  return (await query('SELECT * FROM users WHERE email=? OR alt_email=? LIMIT 1', [e, e]))[0];
};

async function finishLogin(res, user) {
  await query('UPDATE users SET last_login_at=UTC_TIMESTAMP() WHERE id=?', [user.id]);
  res.json({ token: signToken(user), user: publicUser(user) });
}

// Step 1: email + password
r.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await findByEmail(email);
    if (!user || !(await bcrypt.compare(String(password || ''), user.password_hash)))
      return res.status(401).json({ error: 'Email or password is incorrect.' });

    if (process.env.OTP_ON_LOGIN === 'true') {
      if (!String(user.phone || '').trim()) {
        return res.status(409).json({ error: 'Add a phone number to the admin account before enabling SMS login codes.' });
      }
      const code = await issueOtp(user, 'login');
      const tempToken = signToken(user, { stage: 'otp' }, '10m');
      return res.json({ otpRequired: true, tempToken, phone: maskPhone(user.phone), ...devCode(code) });
    }
    await finishLogin(res, user);
  } catch (e) { next(e); }
});

// Step 2 (only when OTP_ON_LOGIN=true): SMS code
r.post('/login/verify', async (req, res, next) => {
  try {
    const { tempToken, code } = req.body || {};
    let p;
    try { p = verifyToken(tempToken); } catch { return res.status(401).json({ error: 'Session expired. Please log in again.' }); }
    if (p.stage !== 'otp') return res.status(400).json({ error: 'Invalid request.' });
    const check = await checkOtp(p.sub, 'login', code);
    if (!check.ok) return res.status(400).json({ error: check.error });
    const [user] = await query('SELECT * FROM users WHERE id=?', [p.sub]);
    await finishLogin(res, user);
  } catch (e) { next(e); }
});

r.post('/login/resend', async (req, res, next) => {
  try {
    let p;
    try { p = verifyToken(req.body?.tempToken); } catch { return res.status(401).json({ error: 'Session expired. Please log in again.' }); }
    const [user] = await query('SELECT * FROM users WHERE id=?', [p.sub]);
    const code = await issueOtp(user, 'login');
    res.json({ ok: true, ...devCode(code) });
  } catch (e) { next(e); }
});

// Forgot password: send code by SMS to the phone saved on the account
r.post('/forgot', async (req, res, next) => {
  try {
    const user = await findByEmail(req.body?.email);
    let extra = {};
    if (user?.phone) extra = devCode(await issueOtp(user, 'reset'));
    // Same answer whether or not the email exists, so nobody can probe accounts
    res.json({ ok: true, message: 'If this email has an account, a code was sent by SMS to its phone number.',
      phone: user?.phone ? maskPhone(user.phone) : undefined, ...extra });
  } catch (e) { next(e); }
});

r.post('/reset', async (req, res, next) => {
  try {
    const { email, code, password } = req.body || {};
    if (!password || password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for the new password.' });
    const user = await findByEmail(email);
    if (!user) return res.status(400).json({ error: 'Wrong code. Please check and try again.' });
    const check = await checkOtp(user.id, 'reset', code);
    if (!check.ok) return res.status(400).json({ error: check.error });
    await query('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(password, 12), user.id]);
    res.json({ ok: true, message: 'Password changed. You can log in now.' });
  } catch (e) { next(e); }
});

r.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [user] = await query('SELECT * FROM users WHERE id=?', [req.user.sub]);
    if (!user) return res.status(401).json({ error: 'Please log in' });
    res.json({ user: publicUser(user), otpOnLogin: process.env.OTP_ON_LOGIN === 'true', smsReady: smsConfigured() });
  } catch (e) { next(e); }
});

r.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, email, alt_email, phone } = req.body || {};
    if (!name?.trim() || !email?.trim()) return res.status(400).json({ error: 'Name and email are required.' });
    const main = email.trim().toLowerCase();
    const alt = String(alt_email || '').trim().toLowerCase() || null;
    if (alt === main) return res.status(400).json({ error: 'The second email must be different from the main one.' });
    const [taken] = await query('SELECT id FROM users WHERE id<>? AND (email IN (?,?) OR alt_email IN (?,?)) LIMIT 1', [req.user.sub, main, alt || main, main, alt || main]);
    if (taken) return res.status(400).json({ error: 'That email is already used.' });
    await query('UPDATE users SET name=?, email=?, alt_email=?, phone=? WHERE id=?', [name.trim(), main, alt, phone?.trim() || null, req.user.sub]);
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'That email is already used.' });
    next(e);
  }
});

r.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { current, password } = req.body || {};
    const [user] = await query('SELECT * FROM users WHERE id=?', [req.user.sub]);
    if (!(await bcrypt.compare(String(current || ''), user.password_hash)))
      return res.status(400).json({ error: 'Current password is incorrect.' });
    if (!password || password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for the new password.' });
    await query('UPDATE users SET password_hash=? WHERE id=?', [await bcrypt.hash(password, 12), user.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default r;
