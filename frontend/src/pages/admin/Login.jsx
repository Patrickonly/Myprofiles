import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Eye, EyeOff, ShieldCheck, ArrowLeft, Sun, Moon, Mail, Lock, KeyRound, Smartphone, MessageSquareText, Check, AlertCircle, Info, ArrowRight,
} from 'lucide-react';
import { useTheme } from '../../lib/theme.js';
import { api, setToken } from '../../lib/api.js';
import { applyAppearance } from '../../../../shared/appearance.js';
import { usePortfolio, initials } from '../../site/shared.jsx';
import { setFavicon } from '../../lib/favicon.js';
import './auth.css';

/* Six boxes for the SMS code: type, paste or use the phone's suggested code */
function OtpInput({ value, onChange, disabled, error }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');
  const focus = (i) => refs.current[Math.max(0, Math.min(5, i))]?.focus();
  useEffect(() => { focus(0); }, []);
  const put = (i, text) => {
    const clean = text.replace(/\D/g, '');
    if (!clean) return;
    const next = (value.slice(0, i) + clean).slice(0, 6);
    onChange(next);
    focus(next.length >= 6 ? 5 : next.length);
  };
  const key = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[i]) onChange(value.slice(0, i) + value.slice(i + 1));
      else if (i > 0) { onChange(value.slice(0, i - 1) + value.slice(i)); focus(i - 1); }
    } else if (e.key === 'ArrowLeft') focus(i - 1);
    else if (e.key === 'ArrowRight') focus(i + 1);
  };
  return (
    <div className={`otp-boxes ${error ? 'shake' : ''}`} role="group" aria-label="6-digit code">
      {digits.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} value={d} disabled={disabled} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={i === 0 ? 6 : 1} aria-label={`Digit ${i + 1}`} className={d ? 'filled' : ''}
          onChange={(e) => put(i, e.target.value)} onKeyDown={(e) => key(i, e)} onFocus={(e) => e.target.select()}
          onPaste={(e) => { e.preventDefault(); put(0, e.clipboardData.getData('text')); }} />
      ))}
    </div>
  );
}

/* How strong the new password is: 0 to 4 */
function strength(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return Math.min(4, s);
}
const STRENGTH = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

function Field({ icon: I, label, aside, children }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}{aside}</span>
      <span className="a-input">{I && <I size={18} className="a-ic" />}{children}</span>
    </label>
  );
}

export default function Login() {
  const nav = useNavigate();
  const { profile: p } = usePortfolio();
  const [mode, setMode] = useState('login'); // login | otp | forgot | reset | done
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [code, setCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [temp, setTemp] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState({ err: '', info: '' });
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [theme, toggleTheme] = useTheme();

  useEffect(() => { applyAppearance(p.appearance); }, [p.appearance]);
  useEffect(() => { setFavicon(p.favicon_url, p.avatar_url); }, [p.favicon_url, p.avatar_url]);
  useEffect(() => { document.title = `Admin login: ${p.full_name}`; }, [p.full_name]);
  // Resend is possible again after 60 seconds
  useEffect(() => { if (!wait) return; const id = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(id); }, [wait]);

  const go = (m, info = '') => { setMode(m); setMsg({ err: '', info }); };
  const run = (fn) => async (e) => {
    e?.preventDefault();
    setBusy(true); setMsg({ err: '', info: '' });
    try { await fn(); } catch (er) { setMsg({ err: er.message, info: '' }); }
    setBusy(false);
  };
  const devNote = (d) => (d.devCode ? ` Test mode: your code is ${d.devCode}.` : '');

  const login = run(async () => {
    const d = await api('/auth/login', { method: 'POST', body: { email, password } });
    if (d.otpRequired) {
      setTemp(d.tempToken); setPhone(d.phone); setCode(''); setWait(60);
      go('otp', devNote(d).trim());
      return;
    }
    setToken(d.token); nav('/admin');
  });
  const verify = run(async () => {
    const d = await api('/auth/login/verify', { method: 'POST', body: { tempToken: temp, code } });
    setToken(d.token); nav('/admin');
  });
  const resend = run(async () => {
    const d = mode === 'otp'
      ? await api('/auth/login/resend', { method: 'POST', body: { tempToken: temp } })
      : await api('/auth/forgot', { method: 'POST', body: { email } });
    setCode(''); setWait(60);
    setMsg({ err: '', info: `A new code was sent.${devNote(d)}` });
  });
  const forgot = run(async () => {
    const d = await api('/auth/forgot', { method: 'POST', body: { email } });
    setPhone(d.phone || ''); setCode(''); setNewPass(''); setConfirm(''); setWait(60);
    go('reset', (d.phone ? '' : d.message || '') + devNote(d));
  });
  const reset = run(async () => {
    if (newPass !== confirm) throw new Error('The two passwords are not the same.');
    await api('/auth/reset', { method: 'POST', body: { email, code, password: newPass } });
    setPassword(''); go('done');
  });

  // Submit the code by itself once all 6 digits are in
  const auto = useRef('');
  useEffect(() => {
    if (mode === 'otp' && code.length === 6 && auto.current !== code && !busy) { auto.current = code; verify(); }
  }, [code, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const score = strength(newPass);
  const step = mode === 'forgot' ? 1 : mode === 'reset' ? 2 : mode === 'done' ? 3 : 0;
  const titles = {
    login: ['Welcome back', 'Log in to update your profile, work, writing and photos.'],
    otp: ['Check your phone', phone ? <>We sent a 6-digit code by SMS to <b>{phone}</b>.</> : 'Enter the 6-digit code we sent by SMS.'],
    forgot: ['Forgot your password?', 'Enter your account email. We will send a reset code by SMS to the phone saved on it.'],
    reset: ['Set a new password', phone ? <>Enter the code sent to <b>{phone}</b>, then choose a new password.</> : 'Enter the code from the SMS, then choose a new password.'],
    done: ['Password changed', 'Your new password is ready. Log in with it now.'],
  };
  const Icon = { login: KeyRound, otp: MessageSquareText, forgot: Mail, reset: ShieldCheck, done: Check }[mode];
  const first = useMemo(() => (p.full_name || '').trim().split(/\s+/).slice(-1)[0], [p.full_name]);

  return (
    <div className="auth">
      <aside className="auth-side" style={p.avatar_url ? { '--photo': `url("${p.avatar_url}")` } : undefined}>
        <div className="side-top">
          <Link to="/" className="side-brand">
            {p.avatar_url ? <img src={p.avatar_url} alt="" /> : <span>{initials(p.short_name || p.full_name)}</span>}
            <b>{p.full_name}</b>
          </Link>
        </div>
        <div className="side-mid">
          <span className="side-chip"><Lock size={14} /> Private admin</span>
          <h2>Your profile, always up to date.</h2>
          <p>Edit your work, writing, awards and photos. Every change shows on your website straight away.</p>
          <ul className="side-badges">
            <li><ShieldCheck size={16} /> Encrypted connection</li>
            <li><Smartphone size={16} /> One-time SMS codes</li>
            <li><KeyRound size={16} /> Locked after 5 wrong tries</li>
          </ul>
        </div>
        <p className="side-foot">{p.company_role}, {p.company_name}</p>
      </aside>

      <main className="auth-main">
        <div className="auth-top">
          <Link to="/" className="auth-back"><ArrowLeft size={16} /> Website</Link>
          <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <span className="theme-ic" key={theme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</span>
          </button>
        </div>

        <div className="auth-panel" key={mode}>
          {step > 0 && (
            <ol className="steps" aria-label="Reset steps">
              {['Email', 'New password', 'Done'].map((s, i) => (
                <li key={s} className={step > i + 1 ? 'done' : step === i + 1 ? 'on' : ''}><span>{step > i + 1 ? <Check size={13} /> : i + 1}</span>{s}</li>
              ))}
            </ol>
          )}
          <span className={`auth-ic ${mode === 'done' ? 'ok' : ''}`}><Icon size={24} /></span>
          <p className="auth-kicker">{mode === 'login' ? `Hello again, ${first}` : 'Admin'}</p>
          <h1>{titles[mode][0]}</h1>
          <p className="auth-sub">{titles[mode][1]}</p>

          {msg.err && <p className="alert err" role="alert"><AlertCircle size={17} />{msg.err}</p>}
          {msg.info && <p className="alert info" role="status"><Info size={17} />{msg.info}</p>}

          {mode === 'login' && (
            <form onSubmit={login} className="auth-form">
              <Field icon={Mail} label="Email">
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="you@example.com" autoFocus />
              </Field>
              <Field icon={Lock} label="Password" aside={<button type="button" className="a-link" onClick={() => go('forgot')}>Forgot password?</button>}>
                <input type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Your password" />
                <button type="button" className="a-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </Field>
              <button className="btn btn-primary block a-submit" disabled={busy}>{busy ? <><span className="spinner" /> Checking…</> : <>Log in <ArrowRight size={17} /></>}</button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={verify} className="auth-form">
              <OtpInput value={code} onChange={setCode} disabled={busy} error={!!msg.err} />
              <button className="btn btn-primary block a-submit" disabled={busy || code.length < 6}>{busy ? <><span className="spinner" /> Checking…</> : 'Verify and log in'}</button>
              <p className="a-resend">Didn’t get it? {wait ? <span>Send a new code in 0:{String(wait).padStart(2, '0')}</span> : <button type="button" className="a-link" onClick={resend} disabled={busy}>Send a new code</button>}</p>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={forgot} className="auth-form">
              <Field icon={Mail} label="Account email">
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="username" autoFocus />
              </Field>
              <button className="btn btn-primary block a-submit" disabled={busy}>{busy ? <><span className="spinner" /> Sending…</> : <>Send code by SMS <ArrowRight size={17} /></>}</button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={reset} className="auth-form">
              <div className="a-field"><span className="a-label">6-digit code</span><OtpInput value={code} onChange={setCode} disabled={busy} error={!!msg.err} /></div>
              <Field icon={Lock} label="New password">
                <input type={show ? 'text' : 'password'} required minLength={8} value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" />
                <button type="button" className="a-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </Field>
              {newPass && (
                <div className="meter" data-s={score} aria-live="polite">
                  <span><i /><i /><i /><i /></span><small>{STRENGTH[score]}. Use 12+ characters with numbers and a symbol.</small>
                </div>
              )}
              <Field icon={Lock} label="Repeat new password">
                <input type={show ? 'text' : 'password'} required value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Type it again" />
                {confirm && <span className={`a-match ${confirm === newPass ? 'ok' : ''}`}>{confirm === newPass ? <Check size={16} /> : null}</span>}
              </Field>
              <button className="btn btn-primary block a-submit" disabled={busy || code.length < 6 || newPass.length < 8 || newPass !== confirm}>{busy ? <><span className="spinner" /> Saving…</> : 'Change password'}</button>
              <p className="a-resend">Didn’t get the SMS? {wait ? <span>Send a new code in 0:{String(wait).padStart(2, '0')}</span> : <button type="button" className="a-link" onClick={resend} disabled={busy}>Send a new code</button>}</p>
            </form>
          )}

          {mode === 'done' && (
            <div className="auth-form">
              <button className="btn btn-primary block a-submit" onClick={() => go('login')}>Log in <ArrowRight size={17} /></button>
            </div>
          )}

          {mode !== 'login' && mode !== 'done' && (
            <button className="a-back" onClick={() => go('login')}><ArrowLeft size={16} /> Back to log in</button>
          )}
        </div>
        <p className="auth-legal">© {new Date().getFullYear()} {p.full_name}. Admin area, not for visitors.</p>
      </main>
    </div>
  );
}
