import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, NavLink, Routes, Route, Link } from 'react-router-dom';
import {
  LayoutDashboard, User, Layers, Milestone, HeartHandshake, Palette, RotateCcw, Sparkles, Briefcase, Image as ImageIcon, Inbox, ShieldCheck, LogOut,
  Plus, Pencil, Trash2, Upload, X, ExternalLink, Mail, MessageCircle, Check, AlertTriangle, Sun, Moon,
  PanelLeftClose, PanelLeftOpen, Home, Eye, EyeOff, ArrowUp, ArrowDown, FolderOpen, Link2, Images, BarChart3, PenLine, Award, Building2,
} from 'lucide-react';
import { api, getToken, setToken, uploadImage } from '../../lib/api.js';
import Icon, { ICONS } from '../../components/Icon.jsx';
import Flag from '../../components/Flag.jsx';
import { useTheme } from '../../lib/theme.js';
import { setFavicon } from '../../lib/favicon.js';
import { usePortfolio } from '../../site/shared.jsx';
import { normalize, applyAppearance, BRAND_PRESETS, APPEARANCE_DEFAULTS, HOME_SECTIONS, HEADING_FONTS, BODY_FONTS, SHARE_BUTTONS, safeShareUrl } from '../../../../shared/appearance.js';
import './admin.css';

const MENU = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/home', label: 'Home page', icon: Home },
  { to: '/admin/work', label: 'Work', icon: Briefcase },
  { to: '/admin/appearance', label: 'Appearance', icon: Palette },
  { to: '/admin/journey', label: 'Journey', icon: Milestone },
  { to: '/admin/writing', label: 'Writing', icon: PenLine },
  { to: '/admin/awards', label: 'Awards & education', icon: Award },
  { to: '/admin/mentors', label: 'Acknowledgements', icon: HeartHandshake },
  { to: '/admin/partners', label: 'Worked with', icon: Building2 },
  { to: '/admin/services', label: 'Services', icon: Layers },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
  { to: '/admin/security', label: 'Security', icon: ShieldCheck },
];

export default function Dashboard() {
  const nav = useNavigate();
  const [me, setMe] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [unread, setUnread] = useState(0);
  const { profile } = usePortfolio();
  const [theme, toggleTheme] = useTheme();
  const [slim, setSlim] = useState(() => { try { return localStorage.getItem('admin-side-slim') === '1'; } catch { return false; } });
  const toggleSlim = () => setSlim((v) => { try { localStorage.setItem('admin-side-slim', v ? '0' : '1'); } catch { /* storage blocked */ } return !v; });

  useEffect(() => {
    if (!getToken()) { nav('/auth/login', { replace: true }); return; }
    api('/auth/me', { auth: true }).then((session) => {
      const user = session?.user || (typeof session?.name === 'string' ? session : null);
      if (!user || typeof user.name !== 'string') {
        throw new Error('The server returned incomplete admin account details. Please sign in again.');
      }
      setMe({ ...session, user });
    }).catch((error) => setSessionError(error.message));
    api('/admin/stats', { auth: true }).then((s) => setUnread(s.unread)).catch(() => {});
    api('/admin/settings', { auth: true }).then((s) => applyAppearance(s.appearance)).catch(() => {});
  }, [nav]);
  useEffect(() => { setFavicon(profile.favicon_url, profile.avatar_url); }, [profile.favicon_url, profile.avatar_url]);

  if (!me) return (
    <div className="page-loader">
      {sessionError ? (
        <section className="session-error-card" aria-labelledby="session-error-title">
          <span className="session-error-icon"><AlertTriangle size={23} /></span>
          <p className="session-error-kicker">Admin access</p>
          <h1 id="session-error-title">Let’s get you signed in</h1>
          <p className="session-error-copy" role="alert">{sessionError}</p>
          <p className="session-error-hint">The admin API is <code>/api/auth/me</code>. Opening <code>/auth/me</code> as a page won’t verify your session.</p>
          <div className="session-error-actions">
            <button type="button" className="btn btn-primary" onClick={() => { setToken(null); nav('/auth/login', { replace: true }); }}>Back to login</button>
            <button type="button" className="btn btn-ghost" onClick={() => location.reload()}>Try again</button>
          </div>
        </section>
      ) : <span />}
    </div>
  );
  const logout = () => { setToken(null); nav('/auth/login'); };

  return (
    <div className={'admin' + (slim ? ' slim' : '')}>
      <aside className="side">
        <div className="side-head">
          <Link to="/" className="auth-brand" title="View site"><span className="auth-logo">PY</span><span className="lbl">Admin panel</span></Link>
          <button type="button" onClick={toggleSlim} className="side-toggle" aria-label={slim ? 'Show menu names' : 'Hide menu names'} title={slim ? 'Show menu names' : 'Hide menu names'}>
            {slim ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>
        <nav>
          {MENU.map(({ to, label, icon: I, end }) => (
            <NavLink key={label} to={to} end={end} title={label} className={({ isActive }) => (isActive ? 'on' : '')}>
              <I size={19} /><span className="lbl">{label}</span>{label === 'Messages' && unread > 0 && <em>{unread}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <button onClick={toggleTheme} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} className="btn btn-ghost btn-sm block">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} <span className="lbl">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span></button>
          <a href="/" target="_blank" rel="noopener" title="View site" className="btn btn-ghost btn-sm block"><ExternalLink size={16} /> <span className="lbl">View site</span></a>
          <button onClick={logout} title="Log out" className="btn btn-ghost btn-sm block"><LogOut size={16} /> <span className="lbl">Log out</span></button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-top">
          <div><small className="muted">Signed in as</small><b>{me.user.name}</b></div>
          <div className="theme-row" style={{ display: 'flex', gap: 8, flexDirection: 'row' }}>
            <a href="/" target="_blank" rel="noopener" className="site-link" title="View site"><ExternalLink size={16} /><span>View site</span></a>
            <button onClick={toggleTheme} className="icon-btn ghost" aria-label="Light / dark"><span className="theme-ic" key={theme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</span></button>
            <button onClick={logout} className="icon-btn ghost" aria-label="Log out"><LogOut size={18} /></button>
          </div>
        </header>
        <Routes>
          <Route index element={<Overview me={me} />} />
          <Route path="profile" element={<Profile />} />
          <Route path="appearance" element={<Appearance />} />
          <Route path="journey" element={<ListManager resource="journey" title="Journey" fields={F.journey} />} />
          <Route path="mentors" element={<ListManager resource="mentors" title="Acknowledgements" sub="Teammates, mentors and people who trusted you. Each card can have a longer story for “Read more”." fields={F.mentors} defaults={{ group_key: 'mentorship' }} />} />
          <Route path="writing" element={<ListManager resource="posts" title="Writing" sub="Articles for the Writing page. Mark up to 3 as “Start here”. Leave an empty line between paragraphs." fields={F.posts} defaults={{ published_on: new Date().toISOString().slice(0, 10), read_min: 2 }} />} />
          <Route path="awards" element={<ListManager resource="milestones" title="Awards & education" sub="Graduations (A1, A0…), awards and certificates. Upload as many photos as you like for each one." fields={F.milestones} defaults={{ kind: 'education' }} />} />
          <Route path="partners" element={<ListManager resource="partners" title="Worked with" sub="Companies and organisations you worked with. A logo shows in place of the name when you add one." fields={F.partners} />} />
          <Route path="services" element={<ListManager resource="services" title="Services" fields={F.services} />} />
          <Route path="skills" element={<ListManager resource="skills" title="Skills" fields={F.skills} />} />
          <Route path="home" element={<HomeSettings />} />
          <Route path="work" element={<WorkManager />} />
          <Route path="projects" element={<WorkManager />} />
          <Route path="designs" element={<WorkManager />} />
          <Route path="messages" element={<Messages onCount={setUnread} />} />
          <Route path="security" element={<Security me={me} />} />
        </Routes>
        <footer className="admin-foot">
          <span>© {new Date().getFullYear()} {me.user.name}. Admin panel</span>
          <nav><a href="/" target="_blank" rel="noopener">View site</a><Link to="/admin/security">Security</Link><button type="button" onClick={logout} className="linklike">Log out</button></nav>
        </footer>
      </main>
    </div>
  );
}

/* ───────── Overview ───────── */
function Overview({ me }) {
  const [s, setS] = useState(null);
  const [msgs, setMsgs] = useState([]);
  useEffect(() => {
    api('/admin/stats', { auth: true }).then(setS).catch(() => {});
    api('/admin/messages', { auth: true }).then((m) => setMsgs(m.slice(0, 4))).catch(() => {});
  }, []);
  const cards = s ? [
    ['Projects', s.projects, Briefcase, 'work'], ['Designs', s.designs, ImageIcon, 'work'], ['Work categories', s.categories, FolderOpen, 'work'],
    ['Services', s.services, Layers, 'services'], ['Skills', s.skills, Sparkles, 'skills'],
    ['Messages', s.messages, Inbox, 'messages'], ['Unread', s.unread, Mail, 'messages'],
  ] : [];
  return (
    <section>
      <h1 className="page-title">Hello, {me.user.name.split(' ').slice(-1)[0]} 👋</h1>
      <p className="muted page-sub">Everything you change here shows on your public profile right away.</p>
      {!me.smsReady && (
        <p className="alert warn"><AlertTriangle size={18} /><span>SMS is in test mode: OTP codes are printed in the server log. Add your SMS API details in <code>backend/.env</code> to send real codes.</span></p>
      )}
      <div className="stat-grid">
        {cards.map(([label, n, I, to]) => (
          <Link key={label} to={'/admin/' + to} className="card stat"><span className="stat-ic"><I size={20} /></span><b>{n}</b><span>{label}</span></Link>
        ))}
      </div>
      <h2 className="block-title">Latest messages</h2>
      {msgs.length === 0 ? <p className="card empty">No messages yet. They will appear here when visitors use the contact form.</p> : (
        <div className="msg-list">{msgs.map((m) => <MessageRow key={m.id} m={m} compact />)}</div>
      )}
    </section>
  );
}

/* ───────── Languages ───────── */
const LANG_TABS = [['en', 'English'], ['rw', 'Kinyarwanda'], ['fr', 'Français'], ['sw', 'Kiswahili']];
function LangTabs({ value, onChange, done = {} }) {
  return (
    <div className="lang-tabs" role="tablist" aria-label="Language">
      {LANG_TABS.map(([k, label]) => (
        <button type="button" key={k} role="tab" aria-selected={value === k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>
          <Flag lang={k} size={20} />{label}{k !== 'en' && <i className={done[k] ? 'ok' : ''} title={done[k] ? 'Translated' : 'Not translated yet'} />}
        </button>
      ))}
    </div>
  );
}

/* ───────── Profile settings ───────── */
const TRANSLATABLE_PROFILE = ['title', 'headline', 'roles', 'tagline', 'about', 'story_title', 'story_text', 'company_role', 'company_blurb', 'location', 'seo_description'];
const PROFILE_FIELDS = [
  ['full_name', 'Full name'], ['short_name', 'Short name (top bar)'], ['title', 'Professional title'],
  ['headline', 'Big headline on the home page (one sentence)', 'area'],
  ['roles', 'Current roles (separate with commas)', 'list'], ['tagline', 'Short intro', 'area'],
  ['about', 'About me (leave an empty line between paragraphs)', 'paras'],
  ['story_title', 'My story: heading', 'area'], ['story_text', 'My story: text (leave an empty line between paragraphs)', 'paras'],
  ['company_role', 'Your role at the company'], ['company_name', 'Company name'], ['company_url', 'Company website'], ['company_email', 'Company email'], ['company_logo_url', 'Company logo', 'image'],
  ['company_blurb', 'About the company', 'area'],
  ['email', 'Email'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number'], ['location', 'Location'],
  ['avatar_url', 'Profile photo (square photo works best; shown in the top bar, home page and About page)', 'image'],
  ['favicon_url', 'Browser tab icon / favicon (square PNG, 512×512 is ideal). Leave empty to use your profile photo', 'image'],
  ['available', 'Show "Available for new projects"', 'bool'],
  ['seo_description', 'Google description (about 155 characters)', 'area'],
];

function Profile() {
  const [s, setS] = useState(null);
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const [lang, setLang] = useState('en');
  useEffect(() => { api('/admin/settings', { auth: true }).then(setS); }, []);
  if (!s) return <div className="page-loader"><span /></div>;

  // English lives in the main fields; other languages in s.translations[lang]
  const src = lang === 'en' ? s : (s.translations?.[lang] || {});
  const fmt = (v, type) => type === 'list' ? (v || []).join(', ') : type === 'paras' ? (v || []).join('\n\n') : v ?? '';
  const toInput = (k, type) => fmt(src[k], type);
  const parse = (type, v) => type === 'list' ? v.split(',').map((x) => x.trimStart()) : type === 'paras' ? v.split(/\n\s*\n/) : v;
  const change = (k, type, v) => {
    if (lang === 'en') return setS({ ...s, [k]: parse(type, v) });
    const tr = { ...(s.translations || {}) };
    tr[lang] = { ...(tr[lang] || {}), [k]: parse(type, v) };
    setS({ ...s, translations: tr });
  };
  const done = Object.fromEntries(['rw', 'fr', 'sw'].map((l) => [l, !!s.translations?.[l]?.tagline]));
  const visible = lang === 'en' ? PROFILE_FIELDS : PROFILE_FIELDS.filter(([k]) => TRANSLATABLE_PROFILE.includes(k));

  async function save(e) {
    e.preventDefault();
    setState({ busy: true, ok: false, err: '' });
    const tidy = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => x.trim()).filter(Boolean) : v]));
    const clean = { ...tidy(s), translations: Object.fromEntries(Object.entries(s.translations || {}).map(([l, o]) => [l, tidy(o)])) };
    try { await api('/admin/settings', { method: 'PUT', body: clean, auth: true }); setState({ busy: false, ok: true, err: '' }); }
    catch (er) { setState({ busy: false, ok: false, err: er.message }); }
  }

  return (
    <section>
      <h1 className="page-title">Profile</h1>
      <p className="muted page-sub">Your name, intro, company and contact details. Choose a language to edit its text.</p>
      <LangTabs value={lang} onChange={setLang} done={done} />
      <form className="card panel form-grid" onSubmit={save} key={lang}>
        {lang !== 'en' && <p className="full alert info">Editing the {LANG_TABS.find((l) => l[0] === lang)[1]} text. Empty fields show the English text on the website.</p>}
        {visible.map(([k, label, type]) => (
          <div key={k} className={['area', 'paras', 'image'].includes(type) ? 'full' : ''}>
            {type === 'bool' ? (
              <label className="check"><input type="checkbox" checked={!!s[k]} onChange={(e) => setS({ ...s, [k]: e.target.checked })} /> {label}</label>
            ) : type === 'image' ? (
              <ImageField label={label} value={s[k]} onChange={(v) => setS({ ...s, [k]: v })} />
            ) : (
              <label>{label}
                {type === 'area' || type === 'paras'
                  ? <textarea rows={type === 'paras' ? 9 : 3} value={toInput(k, type)} placeholder={lang !== 'en' ? fmt(s[k], type) : ''} onChange={(e) => change(k, type, e.target.value)} />
                  : <input value={toInput(k, type)} placeholder={lang !== 'en' ? fmt(s[k], type) : ''} onChange={(e) => change(k, type, e.target.value)} />}
              </label>
            )}
          </div>
        ))}
        <div className="full actions">
          {state.err && <p className="alert err">{state.err}</p>}
          {state.ok && <p className="alert ok"><Check size={16} /> Saved. Your profile is updated.</p>}
          <button className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </section>
  );
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function pick(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setErr('');
    try { const { url } = await uploadImage(file); onChange(url); } catch (er) { setErr(er.message); }
    setBusy(false); e.target.value = '';
  }
  return (
    <div className="image-field">
      <span className="lbl">{label}</span>
      <div className="image-row">
        <div className="thumb">{value ? <img src={value} alt="" /> : <ImageIcon size={22} />}</div>
        <div className="image-ctl">
          <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image link or upload" />
          <div className="row-btns">
            <label className="btn btn-ghost btn-sm"><Upload size={16} /> {busy ? 'Uploading…' : 'Upload'}<input type="file" accept="image/*" hidden onChange={pick} /></label>
            {value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange('')}><X size={16} /> Remove</button>}
          </div>
          <small className="muted">New uploads are stored in Cloudinary.</small>
          {err && <small className="err-txt">{err}</small>}
        </div>
      </div>
    </div>
  );
}

/** Several photos: upload many at once, reorder, remove. Saved one link per line. */
function GalleryField({ label, value, onChange }) {
  const list = String(value || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState('');
  const [link, setLink] = useState('');
  const save = (l) => onChange(l.join('\n'));
  async function pick(e) {
    const files = [...(e.target.files || [])]; if (!files.length) return;
    setErr(''); setBusy(files.length);
    const out = [...list];
    for (const f of files) {
      try { const { url } = await uploadImage(f); out.push(url); save(out); } catch (er) { setErr(er.message); }
      setBusy((b) => b - 1);
    }
    e.target.value = '';
  }
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= list.length) return; const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; save(l); };
  return (
    <div className="image-field">
      <span className="lbl">{label} <small className="muted">· {list.length} photo{list.length === 1 ? '' : 's'}. The first one is the cover.</small></span>
      <div className="gallery-grid">
        {list.map((src, i) => (
          <figure key={src + i} className={`g-item ${i === 0 ? 'cover' : ''}`}>
            <img src={src} alt="" loading="lazy" />
            <div className="g-ctl">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left"><ArrowUp size={14} style={{ transform: 'rotate(-90deg)' }} /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move right"><ArrowDown size={14} style={{ transform: 'rotate(-90deg)' }} /></button>
              <button type="button" onClick={() => save(list.filter((_, k) => k !== i))} aria-label="Remove photo"><Trash2 size={14} /></button>
            </div>
          </figure>
        ))}
        <label className="g-add">
          <Upload size={20} /><span>{busy ? `Uploading ${busy}…` : 'Add photos'}</span>
          <input type="file" accept="image/*" multiple hidden onChange={pick} />
        </label>
      </div>
      <div className="row-btns">
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Or paste an image link" />
        <button type="button" className="btn btn-ghost btn-sm" disabled={!link.trim()} onClick={() => { save([...list, link.trim()]); setLink(''); }}><Plus size={16} /> Add link</button>
      </div>
      {err && <small className="err-txt">{err}</small>}
    </div>
  );
}

/* ───────── Lists (services, skills, projects, designs) ───────── */
const F = {
  services: [['title', 'Title'], ['icon', 'Icon', 'icon'], ['description', 'Description', 'area'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  skills: [['category', 'Category'], ['name', 'Skill'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  projects: [['title', 'Title'], ['url', 'Live link (optional)'], ['link_enabled', 'Allow live link button', 'bool'], ['category_id', 'Category (tab)', 'category'], ['tags', 'Tags (comma separated)'], ['description', 'Description', 'area'], ['image_url', 'Screenshot (optional)', 'image'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  journey: [['year_label', 'Year (e.g. 2024, Today)'], ['title', 'Title'], ['description', 'What happened', 'area'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  mentors: [['name', 'Full name'], ['group_key', 'Group', 'select', [['built_with', 'Built with (teammates)'], ['mentorship', 'Mentorship and guidance'], ['recognition', 'Recognition (people and places that trusted you)']]],
    ['role', 'Short role (e.g. Mentor)'], ['subtitle', 'Line under the name (e.g. Headmaster, Musamvu TVET School)'], ['note', 'Short note on the card', 'area'], ['story', 'Full story for “Read more” (optional)', 'paras'],
    ['link', 'Link (optional: LinkedIn, website)'], ['photo_url', 'Photo or logo (optional: initials show without one)', 'image'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  posts: [['title', 'Title'], ['series', 'Series (e.g. Beginnings, MAISHA)'], ['published_on', 'Date', 'date'], ['read_min', 'Minutes to read', 'num'], ['excerpt', 'Short summary (shown in lists)', 'area'], ['body', 'Article text', 'paras'],
    ['cover_url', 'Cover image (optional)', 'image'], ['slug', 'Link name (e.g. my-first-system). Leave empty to make it from the title'], ['featured', 'Show in “Start here”', 'bool'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  milestones: [['kind', 'Type', 'select', [['education', 'Education / graduation'], ['award', 'Award or prize'], ['certificate', 'Certificate']]], ['title', 'Title (e.g. Advanced Diploma (A1) in IT)'], ['org', 'School or organisation'],
    ['date_label', 'Date (e.g. 2025-05-29, or a year)'], ['result', 'Result (e.g. First Class, 1st place)'], ['summary', 'Short text on the card', 'area'], ['story', 'Full story for “Read more” (optional)', 'paras'],
    ['gallery', 'Photos (graduation day, ceremony, certificate…)', 'gallery'], ['link', 'Link (optional)'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  partners: [['name', 'Name'], ['url', 'Website (optional)'], ['note', 'Short line (shown when there is no logo)'], ['logo_url', 'Logo (PNG or SVG, transparent works best)', 'image'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  designs: [['title', 'Title'], ['category_id', 'Category (tab)', 'category'], ['description', 'Description'], ['image_url', 'Image', 'image'], ['visible', 'Show on the website', 'bool'], ['sort_order', 'Order', 'num']],
  work_categories: [['name', 'Name of the tab (e.g. Mobile apps)'], ['kind', 'Type', 'kind'], ['description', 'Short description (optional)'], ['enabled', 'Show this tab on the website', 'bool'], ['sort_order', 'Order', 'num']],
};

const KIND_OPTIONS = [['systems', 'Live sites & systems', 'Cards open details; live links are optional'], ['gallery', 'Picture gallery', 'Posters, logos, photos']];
const rowLabel = (r) => r.title || r.name;

/**
 * Add, edit, delete, hide/show and reorder the items of one table.
 * filter/defaults let the Work page show only the items of one category.
 */
function ListManager({ resource, title, sub, fields, filter, defaults, categories = [], onChange, embedded }) {
  const [all, setAll] = useState([]);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');
  const [lang, setLang] = useState('en');
  const load = useCallback(() => api(`/admin/list/${resource}`, { auth: true }).then(setAll), [resource]);
  useEffect(() => { load(); setEdit(null); }, [load]);
  const rows = filter ? all.filter(filter) : all;
  const changed = () => { load(); onChange?.(); };
  // Fields that can be written in other languages (not links, numbers, icons, images or switches)
  const trFields = fields.filter(([k, , type]) => !['num', 'image', 'icon', 'bool', 'category', 'kind', 'select', 'gallery', 'date'].includes(type) && !['url', 'link', 'tags', 'slug', 'logo_url'].includes(k) && !(['mentors', 'partners'].includes(resource) && k === 'name'));
  const shown = lang === 'en' ? fields : trFields;
  const val = (k) => (lang === 'en' ? edit[k] : edit.i18n?.[lang]?.[k]) ?? '';
  const setVal = (k, v) => {
    if (lang === 'en') return setEdit({ ...edit, [k]: v });
    const i18n = { ...(edit.i18n || {}) };
    i18n[lang] = { ...(i18n[lang] || {}), [k]: v };
    setEdit({ ...edit, i18n });
  };
  const openEdit = (r) => { setLang('en'); setErr(''); setEdit({ ...r, i18n: r.i18n || {} }); };
  const hasVisible = fields.some(([k]) => k === 'visible' || k === 'enabled');
  const visKey = fields.some(([k]) => k === 'enabled') ? 'enabled' : 'visible';
  // A missing value counts as shown (the database default), never as hidden
  const isOff = (r) => hasVisible && r[visKey] != null && !Number(r[visKey]);

  async function save(e) {
    e.preventDefault(); setErr('');
    try {
      const body = { ...Object.fromEntries(fields.map(([k, , type, opts]) => [k, type === 'bool' ? edit[k] !== 0 && edit[k] !== false : type === 'select' ? (edit[k] || opts[0][0]) : (edit[k] ?? '')])), i18n: edit.i18n || {} };
      if (edit.id) await api(`/admin/list/${resource}/${edit.id}`, { method: 'PUT', body, auth: true });
      else await api(`/admin/list/${resource}`, { method: 'POST', body, auth: true });
      setEdit(null); changed();
    } catch (er) { setErr(er.message); }
  }
  async function remove(r) {
    if (!window.confirm(`Delete "${rowLabel(r)}"?`)) return;
    await api(`/admin/list/${resource}/${r.id}`, { method: 'DELETE', auth: true }); changed();
  }
  async function toggle(r) {
    setErr('');
    try {
      await api(`/admin/list/${resource}/${r.id}`, { method: 'PUT', body: { [visKey]: isOff(r) }, auth: true }); changed();
    } catch (er) { setErr(`Could not change visibility: ${er.message}`); }
  }
  async function move(i, d) {
    const j = i + d; if (j < 0 || j >= rows.length) return;
    const list = rows.slice(); [list[i], list[j]] = [list[j], list[i]];
    setAll(all.map((x) => { const k = list.findIndex((y) => y.id === x.id); return k >= 0 ? { ...x, sort_order: k } : x; }).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
    await api(`/admin/order/${resource}`, { method: 'PUT', body: list.map((x, k) => ({ id: x.id, sort_order: k })), auth: true });
    onChange?.();
  }
  const newItem = () => openEdit({
    sort_order: rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0,
    ...(hasVisible ? { [visKey]: 1 } : {}),
    ...(resource === 'services' ? { icon: 'code' } : {}),
    ...(defaults || {}),
  });
  const H = embedded ? 'h2' : 'h1';
  const one = title.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '');

  return (
    <section>
      <div className="adm-head">
        <div><H className={embedded ? 'block-title tight' : 'page-title'}>{title}</H><p className="muted page-sub">{sub || `${rows.length} items · use the arrows to change the order`}</p></div>
        <button className="btn btn-primary btn-sm" onClick={newItem}><Plus size={17} /> Add</button>
      </div>

      {err && !edit && <p className="alert err">{err}</p>}
      {rows.length === 0 && <p className="card empty">Nothing here yet. Press <b>Add</b> to create the first one.</p>}
      <div className="rows">
        {rows.map((r, i) => {
          const off = isOff(r);
          return (
            <div key={r.id} className={`card row-item ${off ? 'is-off' : ''}`}>
              <div className="order-btns">
                <button className="ob" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
                <button className="ob" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
              </div>
              {['image_url', 'photo_url', 'logo_url', 'cover_url', 'gallery'].some((x) => x in r) && (() => { const src = r.image_url || r.photo_url || r.logo_url || r.cover_url || String(r.gallery || '').split('\n').filter(Boolean)[0]; return <div className="thumb sm">{src ? <img src={src} alt="" loading="lazy" /> : <ImageIcon size={18} />}</div>; })()}
              <div className="row-txt">
                <b>{rowLabel(r)} {off && <em className="off-tag">Hidden</em>}</b>
                <span className="muted">{r.year_label ? `${r.year_label} · ${r.description || ''}` : r.published_on ? `${r.published_on}${r.series ? ` · ${r.series}` : ''}${Number(r.featured) ? ' · Start here' : ''}` : r.kind && 'org' in r ? `${r.kind}${r.org ? ` · ${r.org}` : ''} · ${String(r.gallery || '').split('\n').filter(Boolean).length} photos` : r.group_key ? `${{ built_with: 'Built with', mentorship: 'Mentorship', recognition: 'Recognition' }[r.group_key] || r.group_key} · ${r.subtitle || r.role || ''}` : r.role ? `${r.role} · ${r.note || ''}` : r.category || r.url || r.note || r.description}</span>
              </div>
              <span className="tr-dots" title="Translations: Kinyarwanda, Français, Kiswahili">{['rw', 'fr', 'sw'].map((l) => <i key={l} className={r.i18n?.[l] && Object.values(r.i18n[l]).some(Boolean) ? 'ok' : ''}>{l.toUpperCase()}</i>)}</span>
              {hasVisible && <button className="icon-btn ghost" onClick={() => toggle(r)} aria-label={off ? 'Show on website' : 'Hide from website'} title={off ? 'Hidden: click to show' : 'Showing: click to hide'}>{off ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
              <button className="icon-btn ghost" onClick={() => openEdit(r)} aria-label="Edit"><Pencil size={17} /></button>
              <button className="icon-btn ghost danger" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={17} /></button>
            </div>
          );
        })}
      </div>

      {edit && (
        <div className="modal" onClick={() => setEdit(null)}>
          <form className="card modal-card form-grid" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="full modal-head"><h2>{edit.id ? 'Edit' : 'Add'} {one}</h2><button type="button" className="icon-btn ghost" onClick={() => setEdit(null)}><X size={18} /></button></div>
            <div className="full"><LangTabs value={lang} onChange={setLang} done={Object.fromEntries(['rw', 'fr', 'sw'].map((l) => [l, edit.i18n?.[l] && Object.values(edit.i18n[l]).some(Boolean)]))} /></div>
            {lang !== 'en' && <p className="full alert info">Empty fields show the English text on the website.</p>}
            {shown.map(([k, label, type, opts = []]) => (
              <div key={k} className={['area', 'paras', 'image', 'gallery', 'bool', 'kind'].includes(type) ? 'full' : ''}>
                {type === 'image' ? <ImageField label={label} value={edit[k]} onChange={(v) => setVal(k, v)} />
                  : type === 'gallery' ? <GalleryField label={label} value={edit[k]} onChange={(v) => setEdit({ ...edit, [k]: v })} />
                  : type === 'select' ? (
                    <label>{label}<select value={edit[k] || opts[0]?.[0]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                  )
                  : type === 'date' ? <label>{label}<input type="date" value={edit[k] || ''} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></label>
                  : type === 'bool' ? (
                    <label className="toggle"><span><b>{label}</b></span><input type="checkbox" role="switch" checked={edit[k] !== 0 && edit[k] !== false} onChange={(e) => setEdit({ ...edit, [k]: e.target.checked })} /><i aria-hidden="true" /></label>
                  ) : type === 'kind' ? (
                    <div className="stack-form"><span className="lbl-txt">{label}</span><Choice value={edit[k] || 'systems'} onChange={(v) => setEdit({ ...edit, [k]: v })} options={KIND_OPTIONS} /></div>
                  ) : type === 'category' ? (
                    <label>{label}
                      <select value={edit[k] || ''} onChange={(e) => setEdit({ ...edit, [k]: Number(e.target.value) || null })}>
                        <option value="">— No category (hidden) —</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                  ) : type === 'icon' ? (
                    <label>{label}<select value={edit[k] || 'code'} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}>{Object.keys(ICONS).map((n) => <option key={n}>{n}</option>)}</select></label>
                  ) : (
                    <label>{label}
                      {type === 'area' || type === 'paras'
                        ? <textarea rows={type === 'paras' ? 9 : 4} value={val(k)} placeholder={lang !== 'en' ? edit[k] : ''} onChange={(e) => setVal(k, e.target.value)} />
                        : <input type={type === 'num' ? 'number' : 'text'} required={lang === 'en' && ['title', 'name', 'category', 'year_label'].includes(k)} value={val(k)} placeholder={lang !== 'en' ? edit[k] : ''} onChange={(e) => setVal(k, e.target.value)}
                            list={k === 'category' ? 'cats' : undefined} />}
                    </label>
                  )}
              </div>
            ))}
            {resource === 'skills' && <datalist id="cats">{[...new Set(rows.map((r) => r.category))].map((c) => <option key={c} value={c} />)}</datalist>}
            <div className="full actions">
              {err && <p className="alert err">{err}</p>}
              <button className="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

/* ───────── Work: categories (tabs) and the items inside each ───────── */
function WorkManager() {
  const [cats, setCats] = useState(null);
  const [items, setItems] = useState({ projects: [], designs: [] });
  const [sel, setSel] = useState(null);
  const loadAll = useCallback(() => Promise.all([
    api('/admin/list/work_categories', { auth: true }),
    api('/admin/list/projects', { auth: true }),
    api('/admin/list/designs', { auth: true }),
  ]).then(([c, p, d]) => { setCats(c); setItems({ projects: p, designs: d }); }), []);
  useEffect(() => { loadAll(); }, [loadAll]);
  if (!cats) return <div className="page-loader"><span /></div>;

  const count = (c) => items[c.kind === 'gallery' ? 'designs' : 'projects'].filter((x) => x.category_id === c.id).length;
  const cur = cats.find((c) => c.id === sel) || cats[0];
  const orphans = [...items.projects, ...items.designs].filter((x) => !cats.some((c) => c.id === x.category_id)).length;

  return (
    <section>
      <h1 className="page-title">Work</h1>
      <p className="muted page-sub">Each category is a tab on the website (for example <b>Web &amp; systems</b> and <b>Graphic design</b>). Add new ones, switch them on or off, change their order, then add items inside.</p>

      <div className="work-admin">
        <div className="wa-cats">
          <ListManager resource="work_categories" title="Categories" embedded fields={F.work_categories}
            sub="Tabs with no visible items are not shown on the website." onChange={loadAll} />
          <div className="cat-pick">
            <span className="lbl-txt">Open a category to manage its items</span>
            {cats.map((c) => (
              <button key={c.id} className={`cat-btn ${cur?.id === c.id ? 'on' : ''} ${c.enabled ? '' : 'off'}`} onClick={() => setSel(c.id)}>
                <span className="cat-ic">{c.kind === 'gallery' ? <Images size={17} /> : <Link2 size={17} />}</span>
                <span className="cat-txt"><b>{c.name}</b><small>{c.kind === 'gallery' ? 'Picture gallery' : 'Live sites & systems'}{c.enabled ? '' : ' · hidden'}</small></span>
                <em>{count(c)}</em>
              </button>
            ))}
          </div>
          {orphans > 0 && <p className="alert warn small-note"><AlertTriangle size={16} /><span>{orphans} item(s) have no category and are hidden. Open Edit on them in a category to move them.</span></p>}
        </div>
        <div className="wa-items">
          {cur ? (
            <ListManager key={cur.id} resource={cur.kind === 'gallery' ? 'designs' : 'projects'} embedded
              title={`${cur.name}`} sub={cur.kind === 'gallery' ? 'Pictures in this tab. Click the eye to hide one without deleting it.' : 'Systems and websites in this tab. Click the eye to hide one without deleting it.'}
              fields={cur.kind === 'gallery' ? F.designs : F.projects}
              filter={(r) => r.category_id === cur.id} defaults={{ category_id: cur.id }}
              categories={cats.filter((c) => c.kind === cur.kind)} onChange={loadAll} />
          ) : <p className="card empty">Add a category first.</p>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Messages ───────── */
function MessageRow({ m, compact, onRead, onDelete }) {
  const wa = m.phone ? `https://wa.me/${m.phone.replace(/[^\d]/g, '')}` : null;
  return (
    <article className={`card msg ${m.is_read ? '' : 'unread'}`}>
      <div className="msg-head">
        <b>{m.name}</b>
        <span className="muted">{new Date(m.created_at).toLocaleString()}</span>
      </div>
      {m.subject && <p className="msg-sub">{m.subject}</p>}
      <p className="msg-body">{compact && m.message.length > 160 ? m.message.slice(0, 160) + '…' : m.message}</p>
      <div className="msg-meta">
        {m.email && <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || 'Your message')}`} className="btn btn-ghost btn-sm"><Mail size={15} /> {m.email}</a>}
        {wa && <a href={wa} target="_blank" rel="noopener" className="btn btn-ghost btn-sm"><MessageCircle size={15} /> {m.phone}</a>}
        {!compact && <>
          <button className="btn btn-ghost btn-sm" onClick={() => onRead(m)}><Check size={15} /> {m.is_read ? 'Mark unread' : 'Mark read'}</button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(m)}><Trash2 size={15} /> Delete</button>
        </>}
      </div>
    </article>
  );
}

function Messages({ onCount }) {
  const [list, setList] = useState(null);
  const load = useCallback(() => api('/admin/messages', { auth: true }).then((l) => { setList(l); onCount(l.filter((m) => !m.is_read).length); }), [onCount]);
  useEffect(() => { load(); }, [load]);
  const read = async (m) => { await api(`/admin/messages/${m.id}`, { method: 'PATCH', body: { is_read: !m.is_read }, auth: true }); load(); };
  const del = async (m) => { if (window.confirm('Delete this message?')) { await api(`/admin/messages/${m.id}`, { method: 'DELETE', auth: true }); load(); } };
  if (!list) return <div className="page-loader"><span /></div>;
  return (
    <section>
      <h1 className="page-title">Messages</h1>
      <p className="muted page-sub">From the contact form on your profile.</p>
      {list.length === 0 ? <p className="card empty">No messages yet.</p> : <div className="msg-list">{list.map((m) => <MessageRow key={m.id} m={m} onRead={read} onDelete={del} />)}</div>}
    </section>
  );
}

/* ───────── Security ───────── */
function Security({ me }) {
  const [acc, setAcc] = useState({ name: me.user.name, email: me.user.email, alt_email: me.user.alt_email || '', phone: me.user.phone || '' });
  const [pw, setPw] = useState({ current: '', password: '', confirm: '' });
  const [a, setA] = useState({}); const [b, setB] = useState({});

  const saveAcc = async (e) => { e.preventDefault(); setA({}); try { await api('/auth/me', { method: 'PUT', body: acc, auth: true }); setA({ ok: 'Account updated.' }); } catch (er) { setA({ err: er.message }); } };
  const savePw = async (e) => {
    e.preventDefault(); setB({});
    if (pw.password !== pw.confirm) return setB({ err: 'The new passwords do not match.' });
    try { await api('/auth/change-password', { method: 'POST', body: pw, auth: true }); setB({ ok: 'Password changed.' }); setPw({ current: '', password: '', confirm: '' }); } catch (er) { setB({ err: er.message }); }
  };

  return (
    <section>
      <h1 className="page-title">Security</h1>
      <p className="muted page-sub">Your login details. The phone number receives the SMS codes.</p>
      <div className="two-col">
        <form className="card panel stack" onSubmit={saveAcc}>
          <h2 className="block-title">Account</h2>
          <label>Name<input value={acc.name} onChange={(e) => setAcc({ ...acc, name: e.target.value })} /></label>
          <label>Login email<input type="email" value={acc.email} onChange={(e) => setAcc({ ...acc, email: e.target.value })} /></label>
          <label>Second login email (optional)<input type="email" value={acc.alt_email} onChange={(e) => setAcc({ ...acc, alt_email: e.target.value })} placeholder="you@company.com" /></label>
          <label>Phone for SMS codes<input value={acc.phone} onChange={(e) => setAcc({ ...acc, phone: e.target.value })} placeholder="+2507xxxxxxxx" /></label>
          {a.err && <p className="alert err">{a.err}</p>}{a.ok && <p className="alert ok">{a.ok}</p>}
          <button className="btn btn-primary">Save account</button>
        </form>
        <form className="card panel stack" onSubmit={savePw}>
          <h2 className="block-title">Change password</h2>
          <label>Current password<input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></label>
          <label>New password<input type="password" required minLength={8} value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} autoComplete="new-password" /></label>
          <label>Repeat new password<input type="password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></label>
          {b.err && <p className="alert err">{b.err}</p>}{b.ok && <p className="alert ok">{b.ok}</p>}
          <button className="btn btn-primary">Change password</button>
        </form>
      </div>
      <p className="card panel muted small">
        Two-step login is <b>{me.otpOnLogin ? 'ON' : 'OFF'}</b>. It requires a phone number on this account.
        SMS sending is <b>{me.smsReady ? 'configured' : 'in test mode'}</b>.
        For real delivery, add your provider endpoint, authentication and payload to <code>backend/.env</code>, set <code>SMS_PROVIDER=http</code>, and restart the backend. The same provider sends login and password-reset codes.
      </p>
    </section>
  );
}

/* ───────── Appearance: colours, corners, fonts, sections ───────── */
function Choice({ value, onChange, options }) {
  return (
    <div className="choice" role="radiogroup">
      {options.map(([v, label, hint]) => (
        <button type="button" key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          <b>{label}</b>{hint && <small>{hint}</small>}
        </button>
      ))}
    </div>
  );
}

const SECTION_LABELS = [
  ['mentors', 'Mentors', 'About page: People who helped me'],
  ['company_card', 'Company card', 'About page: Future Innovatech section'],
  ['cta', '“Let’s build it together” band', 'Bottom of the inner pages'],
];
const HERO_LABELS = [
  ['photo', 'Profile photo', 'Your photo at the top of the home page (upload it in Profile)'],
  ['greeting', 'Greeting line', '“Good morning! I’m Patrick.”'],
  ['roles', 'Current roles', 'The list under your name (edit the roles in Profile)'],
  ['stack', 'Featured systems card', 'The rotating card with your live systems'],
  ['badges', 'Floating badges', 'Small badges around the systems card'],
];

function Appearance() {
  const [saved, setSaved] = useState(null);
  const [a, setA] = useState(null);
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  useEffect(() => { api('/admin/settings', { auth: true }).then((s) => { setSaved(s.appearance); setA(normalize(s.appearance)); }); }, []);
  // Show the change right away on this screen; put the saved look back when leaving unsaved
  useEffect(() => { if (a) applyAppearance(a); }, [a]);
  useEffect(() => () => applyAppearance(savedRef.current), []);
  const savedRef = useRef(null); savedRef.current = saved;
  if (!a) return <div className="page-loader"><span /></div>;

  const set = (k, v) => { setA({ ...a, [k]: v }); setState({ busy: false, ok: false, err: '' }); };
  const setShow = (k, v) => set('show', { ...a.show, [k]: v });
  const setFab = (k, v) => set('fab', { ...a.fab, [k]: v });
  const setShare = (k, v) => set('share', { ...a.share, [k]: v });
  const setCustom = (i, k, v) => setShare('custom', a.share.custom.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  const badCustom = a.share.custom.some((c) => (c.label || c.url) && (!String(c.label || '').trim() || !safeShareUrl(c.url)));
  const setBadge = (i, k, v) => set('badges', a.badges.map((b, j) => (j === i ? { ...b, [k]: v } : b)));
  const hexOk = /^#[0-9a-f]{6}$/i.test(a.brand);

  async function save() {
    if (!hexOk) return setState({ busy: false, ok: false, err: 'The colour must look like #00aeef (# and 6 letters or numbers).' });
    if (badCustom) return setState({ busy: false, ok: false, err: 'Each extra share button needs a name and a link starting with https:// (or mailto:).' });
    setState({ busy: true, ok: false, err: '' });
    try { await api('/admin/settings', { method: 'PUT', body: { appearance: a }, auth: true }); setSaved(a); setState({ busy: false, ok: true, err: '' }); }
    catch (er) { setState({ busy: false, ok: false, err: er.message }); }
  }

  return (
    <section>
      <div className="adm-head">
        <div><h1 className="page-title">Appearance</h1><p className="muted page-sub">Colours, corners, font and which sections show on your website. Changes preview here at once and go live when you save.</p></div>
        <button className="btn btn-ghost btn-sm" onClick={() => setA(normalize(APPEARANCE_DEFAULTS))}><RotateCcw size={16} /> Future Innovatech default</button>
      </div>

      <div className="look-grid">
        <div className="look-form">
          <div className="card panel stack-form">
            <h2 className="block-title">Brand colour</h2>
            <div className="swatches">
              {BRAND_PRESETS.map(([name, hex]) => (
                <button type="button" key={hex} title={name} aria-label={name} className={`swatch ${a.brand.toLowerCase() === hex ? 'on' : ''}`} style={{ background: hex }} onClick={() => set('brand', hex)}>
                  {a.brand.toLowerCase() === hex && <Check size={16} />}
                </button>
              ))}
            </div>
            <div className="hex-row">
              <input type="color" value={hexOk ? a.brand : '#00aeef'} onChange={(e) => set('brand', e.target.value)} aria-label="Pick any colour" />
              <input value={a.brand} onChange={(e) => set('brand', e.target.value.trim())} placeholder="#00aeef" maxLength={7} aria-label="Colour code" />
              <span className="muted small-note">Buttons, links and highlights use this colour. Text on it switches between dark and white automatically.</span>
            </div>
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Home card background (light mode)</h2>
            <Choice value={a.panel} onChange={(v) => set('panel', v)} options={[['brand', 'Brand colour', 'Bold'], ['navy', 'Navy', 'Calm and serious'], ['tint', 'Light tint', 'Soft and airy']]} />
            <h2 className="block-title">Dark mode background</h2>
            <Choice value={a.dark_tone} onChange={(v) => set('dark_tone', v)} options={[['navy', 'Navy', 'Brand feel'], ['charcoal', 'Charcoal', 'Neutral grey'], ['black', 'Black', 'Deepest']]} />
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Shape and font</h2>
            <Choice value={a.corners} onChange={(v) => set('corners', v)} options={[['rounded', 'Rounded', 'Pill buttons'], ['soft', 'Soft', 'Slightly rounded'], ['sharp', 'Sharp', 'Square, formal']]} />
            <span className="lbl-txt">Heading font</span>
            <Choice value={a.heading_font} onChange={(v) => set('heading_font', v)} options={HEADING_FONTS} />
            <span className="lbl-txt">Text font</span>
            <Choice value={a.body_font} onChange={(v) => set('body_font', v)} options={BODY_FONTS} />
            <span className="lbl-txt">Text size</span>
            <Choice value={a.text_size} onChange={(v) => set('text_size', v)} options={[['small', 'Small', '15 px'], ['normal', 'Normal', '16 px, recommended'], ['large', 'Large', '17.5 px']]} />
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">What visitors see first</h2>
            <Choice value={a.default_theme} onChange={(v) => set('default_theme', v)} options={[['system', 'Follow device', 'Light or dark like the phone'], ['light', 'Light', ''], ['dark', 'Dark', '']]} />
            <Choice value={a.default_lang} onChange={(v) => set('default_lang', v)} options={[['auto', 'Device language', 'Auto'], ['en', 'English', ''], ['rw', 'Kinyarwanda', ''], ['fr', 'Français', ''], ['sw', 'Kiswahili', '']]} />
            <p className="muted small-note">Visitors can still switch theme and language themselves; their choice is remembered.</p>
            <label className="toggle">
              <span><b>Opening screen with my photo</b><small>Shows your profile photo (Admin → Profile) for a moment while the website opens</small></span>
              <input type="checkbox" role="switch" checked={!!a.show.splash} onChange={(e) => setShow('splash', e.target.checked)} /><i aria-hidden="true" />
            </label>
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Floating badges (home page)</h2>
            <p className="muted small-note">Up to 4 short badges that float around your systems card. On phones they show as a row under the buttons.</p>
            <div className="badge-edit">
              {a.badges.map((b, i) => (
                <div key={i} className="be-row">
                  <span className="be-ic"><Icon name={b.icon} size={18} /></span>
                  <select value={b.icon} onChange={(e) => setBadge(i, 'icon', e.target.value)} aria-label="Icon">{Object.keys(ICONS).map((n) => <option key={n}>{n}</option>)}</select>
                  <input value={b.label} maxLength={28} onChange={(e) => setBadge(i, 'label', e.target.value)} placeholder="e.g. React & Node.js" aria-label="Badge text" />
                  <button type="button" className="icon-btn ghost danger" onClick={() => set('badges', a.badges.filter((_, j) => j !== i))} aria-label="Remove badge"><Trash2 size={16} /></button>
                </div>
              ))}
              {a.badges.length < 4 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('badges', [...a.badges, { icon: 'rocket', label: 'New badge' }])}><Plus size={16} /> Add badge</button>}
            </div>
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Floating contact button</h2>
            <label className="toggle">
              <span><b>Show the button on every page</b><small>A round button in the corner that opens WhatsApp, call or email</small></span>
              <input type="checkbox" role="switch" checked={!!a.fab.enabled} onChange={(e) => setFab('enabled', e.target.checked)} /><i aria-hidden="true" />
            </label>
            {a.fab.enabled && <>
              <Choice value={a.fab.side} onChange={(v) => setFab('side', v)} options={[['right', 'Bottom right', ''], ['left', 'Bottom left', '']]} />
              <div className="toggles">
                {[['whatsapp', 'WhatsApp'], ['call', 'Phone call'], ['email', 'Email']].map(([k, label]) => (
                  <label key={k} className="toggle"><span><b>{label}</b></span><input type="checkbox" role="switch" checked={!!a.fab[k]} onChange={(e) => setFab(k, e.target.checked)} /><i aria-hidden="true" /></label>
                ))}
              </div>
            </>}
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Share buttons</h2>
            <label className="toggle">
              <span><b>Show the share bar</b><small>Under articles (Writing) and on Acknowledgements. Turn off to hide it from visitors.</small></span>
              <input type="checkbox" role="switch" checked={!!a.share.enabled} onChange={(e) => setShare('enabled', e.target.checked)} /><i aria-hidden="true" />
            </label>
            {a.share.enabled && <>
              <div className="toggles">
                {SHARE_BUTTONS.map(([k, label]) => (
                  <label key={k} className="toggle"><span><b>{label}</b></span><input type="checkbox" role="switch" checked={!!a.share[k]} onChange={(e) => setShare(k, e.target.checked)} /><i aria-hidden="true" /></label>
                ))}
              </div>
              <span className="lbl-txt">Your own buttons</span>
              <p className="muted small-note">Add any site. In the link, <code>{'{url}'}</code> becomes the page address and <code>{'{title}'}</code> the page title, e.g. <code>{'https://www.reddit.com/submit?url={url}&title={title}'}</code></p>
              <div className="badge-edit">
                {a.share.custom.map((c, i) => (
                  <div key={i} className="share-row">
                    <input value={c.label} maxLength={30} onChange={(e) => setCustom(i, 'label', e.target.value)} placeholder="Name, e.g. Reddit" aria-label="Button name" />
                    <input value={c.url} maxLength={500} onChange={(e) => setCustom(i, 'url', e.target.value.trim())} placeholder="https://…{url}" aria-label="Share link" aria-invalid={!!c.url && !safeShareUrl(c.url)} />
                    <button type="button" className="icon-btn ghost danger" onClick={() => setShare('custom', a.share.custom.filter((_, j) => j !== i))} aria-label="Remove button"><Trash2 size={16} /></button>
                  </div>
                ))}
                {a.share.custom.length < 8 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShare('custom', [...a.share.custom, { label: '', url: '' }])}><Plus size={16} /> Add share button</button>}
              </div>
            </>}
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Other parts</h2>
            <p className="muted small-note">Home page sections (order, on/off, headings) are in <Link to="/admin/home">Home page</Link>.</p>
            <div className="toggles">
              {SECTION_LABELS.map(([k, label, hint]) => (
                <label key={k} className="toggle">
                  <span><b>{label}</b><small>{hint}</small></span>
                  <input type="checkbox" role="switch" checked={!!a.show[k]} onChange={(e) => setShow(k, e.target.checked)} />
                  <i aria-hidden="true" />
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="look-preview">
          <p className="muted small-note">Preview ({document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'} mode, switch with the theme button)</p>
          <div className={`pv ${a.fab.enabled ? `pv-fab-${a.fab.side}` : ''}`}>
            <div className="pv-bar"><span className="mark">PY</span><b>Patrick Y.</b><span className="pv-nav"><i className="on">Home</i><i>About</i><i>Work</i></span></div>
            <div className="pv-body">
              {a.show.greeting && <p className="pv-hello">👋 Good morning! I’m Patrick.</p>}
              <h3 className="pv-name">YUMVAGUSENGA <span>Patrick</span></h3>
              <p className="pv-lead">I build modern web apps, business systems and IT infrastructure.</p>
              <div className="pv-btns"><span className="btn btn-primary btn-sm">Hire me</span><span className="btn btn-line btn-sm">See my work</span></div>
              {a.show.stack && (
                <div className="stack-panel pv-panel">
                  <div className="stack-info">
                    <span className="si-domain"><span className="live-dot" />verison1.maisha.rw</span>
                    <div className="si-txt"><b>MAISHA SYSTEM</b><p>The first release of the MAISHA business management system.</p></div>
                    <div className="si-ctl"><div className="dots"><span className="dot-btn on"><span /></span><span className="dot-btn" /><span className="dot-btn" /></div><span className="open-live">Open live site</span></div>
                  </div>
                </div>
              )}
              {a.show.badges && a.badges.length > 0 && <div className="pv-badges">{a.badges.map((b, i) => <span key={i}><Icon name={b.icon} size={13} />{b.label}</span>)}</div>}
              <div className="pv-tile"><span className="tile-ic"><Layers size={18} /></span><div><b>Services</b><small>10 services, from websites to servers.</small></div></div>
            </div>
            {a.fab.enabled && <span className="pv-fabbtn"><MessageCircle size={18} /></span>}
          </div>
          <div className="look-actions">
            {state.err && <p className="alert err">{state.err}</p>}
            {state.ok && <p className="alert ok"><Check size={16} /> Saved. Your website now uses this look.</p>}
            <button className="btn btn-primary block" onClick={save} disabled={state.busy}>{state.busy ? 'Saving…' : 'Save appearance'}</button>
          </div>
        </aside>
      </div>
    </section>
  );
}

/* ───────── Home page: sections, order, headings, numbers ───────── */
function HomeSettings() {
  const [a, setA] = useState(null);
  const [open, setOpen] = useState(null);
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const [counts, setCounts] = useState({});
  useEffect(() => {
    api('/admin/settings', { auth: true }).then((s) => setA(normalize(s.appearance)));
    api('/admin/stats', { auth: true }).then(setCounts).catch(() => {});
  }, []);
  if (!a) return <div className="page-loader"><span /></div>;

  const set = (k, v) => { setA({ ...a, [k]: v }); setState({ busy: false, ok: false, err: '' }); };
  const secs = a.home_sections;
  const setSec = (i, k, v) => set('home_sections', secs.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const moveSec = (i, d) => { const j = i + d; if (j < 0 || j >= secs.length) return; const l = secs.slice(); [l[i], l[j]] = [l[j], l[i]]; set('home_sections', l); };
  const setStat = (i, k, v) => set('stats', a.stats.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const info = (k) => HOME_SECTIONS.find((s) => s.key === k) || { label: k };
  const preview = (v) => String(v || '').replace(/\{(projects|designs|services|skills)\}/g, (_, k) => counts[k] ?? '?');

  async function save() {
    setState({ busy: true, ok: false, err: '' });
    try {
      const fresh = await api('/admin/settings', { auth: true });
      const merged = { ...normalize(fresh.appearance), home_sections: a.home_sections, stats: a.stats, home_work_limit: a.home_work_limit, home_services_limit: a.home_services_limit, show: { ...normalize(fresh.appearance).show, ...pickShow(a.show) } };
      await api('/admin/settings', { method: 'PUT', body: { appearance: merged }, auth: true });
      setState({ busy: false, ok: true, err: '' });
    } catch (er) { setState({ busy: false, ok: false, err: er.message }); }
  }
  const pickShow = (sh) => Object.fromEntries(HERO_LABELS.map(([k]) => [k, sh[k]]));

  return (
    <section>
      <div className="adm-head">
        <div><h1 className="page-title">Home page</h1><p className="muted page-sub">Choose what visitors see on the home page, in which order, and the heading of each part.</p></div>
        <a href="/" target="_blank" rel="noopener" className="btn btn-ghost btn-sm"><ExternalLink size={16} /> View home page</a>
      </div>

      <div className="two-col wide-left">
        <div className="look-form">
          <div className="card panel stack-form">
            <h2 className="block-title">Top of the page</h2>
            <div className="toggles">
              {HERO_LABELS.map(([k, label, hint]) => (
                <label key={k} className="toggle"><span><b>{label}</b><small>{hint}</small></span>
                  <input type="checkbox" role="switch" checked={!!a.show[k]} onChange={(e) => set('show', { ...a.show, [k]: e.target.checked })} /><i aria-hidden="true" /></label>
              ))}
            </div>
          </div>

          <div className="card panel stack-form">
            <h2 className="block-title">Sections (top to bottom)</h2>
            <p className="muted small-note">Switch a section on or off, move it with the arrows, and press <b>Heading</b> to write your own title. Leave the title empty to use the standard text in all 4 languages.</p>
            <div className="sec-list">
              {secs.map((s, i) => (
                <div key={s.key} className={`sec-row ${s.on ? '' : 'is-off'}`}>
                  <div className="sec-main">
                    <div className="order-btns">
                      <button className="ob" onClick={() => moveSec(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
                      <button className="ob" onClick={() => moveSec(i, 1)} disabled={i === secs.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
                    </div>
                    <span className="sec-txt"><b>{s.title || info(s.key).label}</b><small>{info(s.key).hint}</small></span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(open === s.key ? null : s.key)}><Pencil size={14} /> Heading</button>
                    <label className="toggle bare" title={s.on ? 'Showing' : 'Hidden'}><input type="checkbox" role="switch" checked={s.on} onChange={(e) => setSec(i, 'on', e.target.checked)} /><i aria-hidden="true" /></label>
                  </div>
                  {open === s.key && (
                    <div className="sec-edit">
                      <label>Title<input value={s.title} onChange={(e) => setSec(i, 'title', e.target.value)} placeholder={`Standard: ${info(s.key).label}`} maxLength={80} /></label>
                      <label>Short text under the title<input value={s.sub} onChange={(e) => setSec(i, 'sub', e.target.value)} placeholder="Standard text" maxLength={200} /></label>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="two">
              <label>Work items per tab on the home page<input type="number" min={1} max={24} value={a.home_work_limit} onChange={(e) => set('home_work_limit', e.target.value)} /></label>
              <label>Services on the home page<input type="number" min={1} max={24} value={a.home_services_limit} onChange={(e) => set('home_services_limit', e.target.value)} /></label>
            </div>
          </div>
        </div>

        <div className="look-form">
          <div className="card panel stack-form">
            <h2 className="block-title"><BarChart3 size={18} /> Numbers strip</h2>
            <p className="muted small-note">Up to 6 figures. Type <code>{'{projects}'}</code>, <code>{'{designs}'}</code>, <code>{'{services}'}</code> or <code>{'{skills}'}</code> and the number is counted for you.</p>
            <div className="stat-edit">
              {a.stats.map((x, i) => (
                <div key={i} className="se-row">
                  <input value={x.value} onChange={(e) => setStat(i, 'value', e.target.value)} placeholder="e.g. 10+" aria-label="Number" maxLength={20} />
                  <input value={x.label} onChange={(e) => setStat(i, 'label', e.target.value)} placeholder="e.g. Happy clients" aria-label="Label" maxLength={40} />
                  <button type="button" className="icon-btn ghost danger" onClick={() => set('stats', a.stats.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={16} /></button>
                  <small className="muted se-pv">Shows: <b>{preview(x.value)}</b> {x.label}</small>
                </div>
              ))}
              {a.stats.length < 6 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('stats', [...a.stats, { value: '', label: '' }])}><Plus size={16} /> Add a number</button>}
            </div>
          </div>
          <div className="card panel stack-form sticky-save">
            {state.err && <p className="alert err">{state.err}</p>}
            {state.ok && <p className="alert ok"><Check size={16} /> Saved. The home page is updated.</p>}
            <button className="btn btn-primary block" onClick={save} disabled={state.busy}>{state.busy ? 'Saving…' : 'Save home page'}</button>
            <p className="muted small-note">Work tabs are managed in <Link to="/admin/work">Work</Link>; services, journey, skills and mentors in their own menus.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
