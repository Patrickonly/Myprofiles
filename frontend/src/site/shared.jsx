import { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Check, Send, ArrowRight, X, Download, Mail, Copy, Link2, MessageCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { useLang } from '../i18n/index.jsx';
import { normalize } from '../../../shared/appearance.js';

/** Which sections are switched on in Admin → Appearance */
export const useShow = () => normalize(useData().profile.appearance).show;
export const useLook = () => normalize(useData().profile.appearance);
import { fallback } from '../lib/fallback.js';

/* ───────── Data shared by every page ───────── */
const CACHE_KEY = 'py_portfolio_v3';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; } };
const writeCache = (d) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch { /* ignore */ } };

export const DataCtx = createContext(fallback);
export const useData = () => useContext(DataCtx);

export function usePortfolio() {
  const [data, setData] = useState(() => readCache() || fallback);
  useEffect(() => { api('/portfolio').then((d) => { setData(d); writeCache(d); }).catch(() => {}); }, []);
  return {
    ...fallback, ...data,
    profile: { ...fallback.profile, ...(data.profile || {}) },
    journey: data.journey || fallback.journey,
    mentors: data.mentors || fallback.mentors,
    categories: data.categories || fallback.categories,
    posts: data.posts || fallback.posts,
    milestones: data.milestones || fallback.milestones,
    partners: data.partners || fallback.partners,
  };
}

/* ───────── Small helpers ───────── */
export const digits = (p = '') => p.replace(/[^\d+]/g, '');
export const prettyPhone = (p = '') => { const d = digits(p); return d.startsWith('+250') && d.length === 13 ? `+250 ${d.slice(4, 7)} ${d.slice(7, 10)} ${d.slice(10)}` : p; };
export const host = (u = '') => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return u; } };
export const initials = (t = '') => t.replace(/[^A-Za-z ]/g, ' ').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export const waLink = (p) => `https://wa.me/${digits(p.whatsapp || p.phone).replace('+', '')}`;

/** Greeting that follows the visitor's time of day, in the chosen language */
export function greetingKey() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
}

/** Sets the browser tab title and Google description for each page */
export function useSeo(title, description) {
  useEffect(() => {
    document.title = title;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}

/* ───────── Company mark (uploaded logo, or a clean placeholder) ───────── */
export function CompanyMark({ p, size = 40 }) {
  if (p.company_logo_url) return <img className="co-logo" src={p.company_logo_url} alt={p.company_name} style={{ height: size }} />;
  return <span className="co-mark" style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }} aria-hidden="true">{initials(p.company_name).slice(0, 1)}<i>{initials(p.company_name).slice(1, 2).toLowerCase()}</i></span>;
}

/* ───────── Page header used on inner pages ───────── */
export function PageHead({ crumb, eyebrow, title, intro, children }) {
  const { t } = useLang();
  return (
    <header className="page-head">
      <div className="wrap">
        {eyebrow ? <p className="eyebrow-note ld">{eyebrow}</p>
          : <nav className="crumbs ld" aria-label="Breadcrumb"><Link to="/">{t('nav.home')}</Link><span aria-hidden="true">/</span><span>{crumb}</span></nav>}
        <h1 className="ld" style={{ '--i': 1 }}>{title}</h1>
        {intro && <p className="page-intro ld" style={{ '--i': 2 }}>{intro}</p>}
        {children && <div className="ld" style={{ '--i': 3 }}>{children}</div>}
      </div>
    </header>
  );
}

/** Section heading: title on the left, a short line (and a link) on the right */
export function SecHead({ title, sub, children }) {
  return (
    <div className="sec-head">
      <h2>{title}</h2>
      {(sub || children) && <div className="sec-side">{sub ? <p className="sec-sub">{sub}</p> : null}{children}</div>}
    </div>
  );
}

/* ───────── Share this page ───────── */
const Linkedin = ({ size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>;
const Facebook = ({ size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07Z" /></svg>;
const XLogo = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" /></svg>;

/** Share buttons; which ones show (or none) is set in Admin → Appearance */
export function ShareBar({ title }) {
  const { t } = useLang();
  const share = useLook().share;
  if (!share.enabled) return null;
  const url = typeof location !== 'undefined' ? location.href : '';
  const u = encodeURIComponent(url); const tx = encodeURIComponent(title || document.title);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); ToastBus.show(t('share.copied')); } catch { /* ignore */ }
  };
  const ext = { target: '_blank', rel: 'noopener' };
  const fill = (tpl) => tpl.replaceAll('{url}', u).replaceAll('{title}', tx);
  return (
    <div className="share">
      <span>{t('share.label')}</span>
      {share.linkedin && <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} {...ext}><Linkedin size={16} /> LinkedIn</a>}
      {share.whatsapp && <a href={`https://wa.me/?text=${tx}%20${u}`} {...ext}><MessageCircle size={16} /> WhatsApp</a>}
      {share.x && <a href={`https://x.com/intent/post?url=${u}&text=${tx}`} {...ext}><XLogo /> X</a>}
      {share.facebook && <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} {...ext}><Facebook size={16} /> Facebook</a>}
      {share.telegram && <a href={`https://t.me/share/url?url=${u}&text=${tx}`} {...ext}><Send size={16} /> Telegram</a>}
      {share.custom.map((c, i) => (
        <a key={i} href={fill(c.url)} {...(c.url.startsWith('mailto:') ? {} : ext)}><Link2 size={16} /> {c.label}</a>
      ))}
      {share.email && <a href={`mailto:?subject=${tx}&body=${u}`}><Mail size={16} /> Email</a>}
      {share.copy && <button type="button" onClick={copy}><Link2 size={16} /> {t('share.copy')}</button>}
    </div>
  );
}

/** Lets components outside the layout show the small toast */
export const ToastBus = { show: () => {} };

/* ───────── Dialog for "Read more" ───────── */
export function Dialog({ onClose, head, children, label }) {
  const { t } = useLang();
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="dlg-scrim" onClick={onClose}>
      <div className="dlg" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <div className="dlg-head">{head}<button className="icon-btn" onClick={onClose} aria-label={t('close')} autoFocus><X size={18} /></button></div>
        <div className="dlg-body">{children}</div>
      </div>
    </div>
  );
}

/* ───────── Photo viewer (designs, graduation photos) ───────── */
export function Lightbox({ list, index, setIndex, caption }) {
  const { t } = useLang();
  useEffect(() => {
    if (index < 0) return;
    const key = (e) => {
      if (e.key === 'Escape') setIndex(-1);
      if (e.key === 'ArrowRight') setIndex((x) => (x + 1) % list.length);
      if (e.key === 'ArrowLeft') setIndex((x) => (x - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, list.length, setIndex]);
  const cur = list[index];
  if (!cur) return null;
  const many = list.length > 1;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setIndex(-1)}>
      <button className="lb-close" aria-label={t('close')}><X /></button>
      {many && <button className="lb-nav prev" aria-label={t('previous')} onClick={(e) => { e.stopPropagation(); setIndex((index - 1 + list.length) % list.length); }}><ChevronLeft /></button>}
      <figure onClick={(e) => e.stopPropagation()} key={index}>
        <img src={cur.src} alt={cur.alt || ''} />
        <figcaption>
          <span>{caption ? caption(cur) : null}{many && <span className="lb-count"> {index + 1} / {list.length}</span>}</span>
          <a href={cur.src} download target="_blank" rel="noopener" className="btn btn-sm on-dark"><Download size={16} /> {t('download')}</a>
        </figcaption>
      </figure>
      {many && <button className="lb-nav next" aria-label={t('next')} onClick={(e) => { e.stopPropagation(); setIndex((index + 1) % list.length); }}><ChevronRight /></button>}
    </div>
  );
}

/* ───────── Call-to-action at the bottom of pages ───────── */
export function CtaBand() {
  const { profile: p } = useData();
  const { t } = useLang();
  if (!normalize(p.appearance).show.cta) return null;
  return (
    <section className="cta-band">
      <div className="wrap cta-in">
        <h2>{t('ctaTitle')}</h2>
        <div className="cta-actions">
          <Link className="btn btn-ink" to="/work-with-me">{t('nav.workWithMe')} <ArrowRight size={17} /></Link>
          <a className="btn btn-line" href={waLink(p)} target="_blank" rel="noopener"><MessageCircle size={17} /> {t('chatWa')}</a>
        </div>
      </div>
    </section>
  );
}

/* ───────── Contact form: saved on the site, or opened in the visitor's own email app ───────── */
const MAX = 5000;
export function ContactForm() {
  const { t } = useLang();
  const { profile: p } = useData();
  const [f, setF] = useState({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: k === 'message' ? e.target.value.slice(0, MAX) : e.target.value });
  const short = f.message.trim().length < 20;
  const text = () => `${f.message.trim()}\n\n${f.name}${f.subject ? `\n${f.subject}` : ''}${f.phone ? `\n${f.phone}` : ''}${f.email ? `\n${f.email}` : ''}`;

  async function submit(e) {
    e.preventDefault();
    if (short) return setState({ busy: false, ok: false, err: t('wwm.min') });
    setState({ busy: true, ok: false, err: '' });
    try {
      await api('/contact', { method: 'POST', body: f });
      setState({ busy: false, ok: true, err: '' });
      setF({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch (er) { setState({ busy: false, ok: false, err: er.message }); }
  }
  const openMail = () => { location.href = `mailto:${p.email}?subject=${encodeURIComponent(f.subject || t('form.need'))}&body=${encodeURIComponent(text())}`; };
  const copyMsg = async () => { try { await navigator.clipboard.writeText(text()); ToastBus.show(t('wwm.copied')); } catch { /* ignore */ } };

  if (state.ok) {
    return (
      <div className="form form-done" role="status">
        <span className="done-ic"><Check size={30} /></span>
        <h3>{t('form.sentTitle')}</h3>
        <p>{t('form.sentText')}</p>
        <button className="btn btn-line" onClick={() => setState({ busy: false, ok: false, err: '' })}>{t('form.another')}</button>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={submit} noValidate={false}>
      <div className="two">
        <label>{t('form.name')}<input required value={f.name} onChange={set('name')} placeholder={t('form.namePh')} autoComplete="name" /></label>
        <label>{t('form.email')}<input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" /></label>
      </div>
      <div className="two">
        <label>{t('form.phone')}<input value={f.phone} onChange={set('phone')} placeholder="+250 7xx xxx xxx" inputMode="tel" autoComplete="tel" /></label>
        <label>{t('form.need')}<input value={f.subject} onChange={set('subject')} placeholder={t('form.needPh')} /></label>
      </div>
      <label>{t('form.message')}
        <textarea required rows={6} value={f.message} onChange={set('message')} placeholder={t('form.messagePh')} />
        <span className="hint"><span>{t('wwm.min')}</span><span>{t('wwm.count', { n: f.message.length.toLocaleString() })}</span></span>
      </label>
      <input className="hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
      {state.err && <p className="alert err" role="alert">{state.err}</p>}
      <div className="form-actions">
        <button className="btn btn-primary" disabled={state.busy}>{state.busy ? <><span className="spinner" /> {t('form.sending')}</> : <>{t('form.send')} <Send size={17} /></>}</button>
        <button type="button" className="btn btn-line" onClick={openMail} disabled={short}><Mail size={17} /> {t('wwm.openMail')}</button>
        <button type="button" className="btn btn-line" onClick={copyMsg} disabled={short}><Copy size={17} /> {t('wwm.copyMsg')}</button>
      </div>
      <p className="form-note">{t('wwm.mailNote', { email: p.email })}</p>
    </form>
  );
}
