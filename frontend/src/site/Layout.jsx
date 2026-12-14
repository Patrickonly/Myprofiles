import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Home, User, Layers, Briefcase, Sun, Moon, MessageCircle, Mail, Phone, ArrowUpRight, Globe, Check, ChevronDown, LogIn,
  LayoutDashboard, Lock, Award, PenLine, HeartHandshake, Send, Menu, X, MoreHorizontal, FolderOpen, Sparkles,
} from 'lucide-react';
import { getToken } from '../lib/api.js';
import { useTheme } from '../lib/theme.js';
import { BackToTop, useToast, tapFeedback } from '../components/Motion.jsx';
import { LangProvider, useLang, LANGS } from '../i18n/index.jsx';
import { LANG_NAMES } from '../i18n/ui.js';
import { applyAppearance, normalize } from '../../../shared/appearance.js';
import FloatingContact from '../components/FloatingContact.jsx';
import Flag from '../components/Flag.jsx';
import { DataCtx, ToastBus, usePortfolio, CompanyMark, initials, waLink, prettyPhone, digits, host } from './shared.jsx';

/* Every public page, in menu order */
export const PAGES = [
  { to: '/', key: 'home', icon: Home, end: true },
  { to: '/about', key: 'about', icon: User },
  { to: '/work', key: 'work', icon: Briefcase },
  { to: '/services', key: 'services', icon: Layers },
  { to: '/skills', key: 'skills', icon: Sparkles },
  { to: '/awards', key: 'awards', icon: Award },
  { to: '/writing', key: 'writing', icon: PenLine },
  { to: '/acknowledgements', key: 'thanks', icon: HeartHandshake },
  { to: '/work-with-me', key: 'workWithMe', icon: Send },
];
const TABS = ['/', '/work', '/awards', '/writing'];

export const ToastCtx = { show: () => {} };

function setLinks(href) {
  for (const rel of ['icon', 'apple-touch-icon']) {
    let l = document.querySelector(`link[rel="${rel}"]`);
    if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); }
    l.removeAttribute('type'); l.href = href;
  }
}
/** Uses the uploaded favicon as is; a profile photo is cut into a neat circle first. */
function setFavicon(favicon, photo) {
  if (favicon) return setLinks(favicon);
  if (!photo) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d');
      const side = Math.min(img.width, img.height);
      x.beginPath(); x.arc(64, 64, 64, 0, Math.PI * 2); x.clip();
      x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 128, 128);
      setLinks(c.toDataURL('image/png'));
    } catch { setLinks(photo); }
  };
  img.onerror = () => {};
  img.src = photo;
}

/** Closes a popup when you click outside it or press Escape */
function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (ref && !ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    if (ref) document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open, setOpen, ref]);
}

/* Language menu with flags: English, Kinyarwanda, Français, Kiswahili */
const LANG_HINT = { en: 'International', rw: 'Rwanda', fr: 'France, Afrique', sw: 'East Africa' };

function LangMenu() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  const pick = (l) => { setLang(l); setOpen(false); tapFeedback(); };
  return (
    <div className={`lang ${open ? 'open' : ''}`} ref={ref}>
      <button className="lang-btn" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={`${t('language')}: ${LANG_NAMES[lang]}`}>
        <Flag lang={lang} size={22} key={lang} className="pop-in" /><span className="lang-code">{lang.toUpperCase()}</span><ChevronDown size={15} className="chev" />
      </button>
      <div className="lang-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
      <div className="lang-menu" role="listbox" aria-label={t('language')}>
        <div className="lang-head"><Globe size={16} />{t('language')}</div>
        {LANGS.map((l) => (
          <button key={l} role="option" aria-selected={lang === l} className={lang === l ? 'on' : ''} onClick={() => pick(l)} tabIndex={open ? 0 : -1}>
            <Flag lang={l} size={30} />
            <span className="lang-txt"><b>{LANG_NAMES[l]}</b><small>{LANG_HINT[l]}</small></span>
            <span className="lang-check">{lang === l && <Check size={16} />}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* Flag buttons (footer and menu sheet) */
function LangButtons() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="f-langs" role="group" aria-label={t('language')}>
      {LANGS.map((l) => (
        <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)} aria-pressed={lang === l} title={LANG_NAMES[l]}>
          <Flag lang={l} size={20} /><span>{LANG_NAMES[l]}</span>
        </button>
      ))}
    </div>
  );
}

/* "Work" with a small menu: projects & designs, services */
function WorkDrop() {
  const { t } = useLang();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  useEffect(() => setOpen(false), [pathname]);
  const on = pathname.startsWith('/work') && !pathname.startsWith('/work-with-me') || pathname.startsWith('/services');
  return (
    <div className={`nav-drop ${open ? 'open' : ''} ${on ? 'on' : ''}`} ref={ref} onMouseEnter={() => matchMedia('(hover: hover)').matches && setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>{t('nav.work')} <ChevronDown size={15} className="chev" /></button>
      <div className="drop-menu">
        <NavLink to="/work"><FolderOpen size={18} /><span><b>{t('nav.projects')}</b><small>{t('workIntro')}</small></span></NavLink>
        <NavLink to="/services"><Layers size={18} /><span><b>{t('nav.services')}</b><small>{t('servicesIntro')}</small></span></NavLink>
      </div>
    </div>
  );
}

function MenuSheet({ open, onClose, theme, toggleTheme, signedIn, showLogin }) {
  const { t } = useLang();
  useDismiss(open, onClose);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  return (
    <>
      <div className={`sheet-scrim ${open ? 'open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sheet ${open ? 'open' : ''}`} aria-label={t('nav.menu')} aria-hidden={!open} inert={!open}>
        <div className="sheet-head">
          <b>{t('nav.menu')}</b>
          <button className="icon-btn" onClick={onClose} aria-label={t('close')}><X size={18} /></button>
        </div>
        <nav>
          {PAGES.map(({ to, key, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}><I size={19} />{t(`nav.${key}`)}</NavLink>
          ))}
        </nav>
        <div className="sheet-foot">
          <LangButtons />
          <div className="cta-row" style={{ marginTop: 4 }}>
            <button className="btn btn-line btn-sm" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? t('toLight') : t('toDark')}</button>
            {showLogin && <Link className="btn btn-line btn-sm" to={signedIn ? '/admin' : '/admin/login'} onClick={onClose}>{signedIn ? <LayoutDashboard size={16} /> : <LogIn size={16} />}{signedIn ? t('dashboard') : t('login')}</Link>}
          </div>
        </div>
      </aside>
    </>
  );
}

function Shell() {
  const data = usePortfolio();
  const p = data.profile;
  const { t, tp } = useLang();
  const { pathname } = useLocation();
  const [theme, toggleTheme] = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, toastNode] = useToast();
  ToastCtx.show = toast; ToastBus.show = toast;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); setMenu(false); }, [pathname]);
  // Colours, corners and font chosen in Admin → Appearance
  useEffect(() => { applyAppearance(p.appearance); }, [p.appearance]);
  // Browser tab icon follows Admin → Profile (favicon, or the profile photo in a circle)
  useEffect(() => { setFavicon(p.favicon_url, p.avatar_url); }, [p.favicon_url, p.avatar_url]);
  // The site has drawn: fade out the opening screen from index.html
  useEffect(() => { window.__hideSplash?.(); }, []);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const tabIndex = TABS.findIndex((to) => (to === '/' ? pathname === '/' : pathname.startsWith(to) && !pathname.startsWith('/work-with-me')));
  const place = tp(p, 'location');
  const look = normalize(p.appearance);
  const signedIn = !!getToken();
  const showDashboardLink = signedIn;
  const brandMark = p.avatar_url ? <img className="mark" src={p.avatar_url} alt="" /> : <span className="mark">{initials(p.short_name || p.full_name) || 'PY'}</span>;

  return (
    <DataCtx.Provider value={data}>
      <div className={`site fab-${look.fab.enabled ? look.fab.side : 'off'}`}>
        <a href="#main" className="skip">{t('skip')}</a>
        <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
          <div className="wrap topbar-in">
            <Link to="/" className="brand" aria-label={t('nav.home')}>
              {brandMark}
              <span className="brand-txt">
                <b><span className="full">{p.full_name}</span><span className="short">{p.short_name}</span></b>
                <small>{tp(p, 'company_role')}, {p.company_name}</small>
              </span>
            </Link>
            <nav className="topnav" aria-label="Main">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.home')}</NavLink>
              <NavLink to="/about" className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.about')}</NavLink>
              <WorkDrop />
              <NavLink to="/skills" className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.skills')}</NavLink>
              <NavLink to="/awards" className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.awards')}</NavLink>
              <NavLink to="/writing" className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.writing')}</NavLink>
              <NavLink to="/acknowledgements" className={({ isActive }) => (isActive ? 'on' : '')}>{t('nav.thanks')}</NavLink>
            </nav>
            <div className="top-actions">
              <LangMenu />
              <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? t('toLight') : t('toDark')} title={theme === 'dark' ? t('toLight') : t('toDark')}>
                <span className="theme-ic" key={theme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</span>
              </button>
              {showDashboardLink && (
                <Link to={signedIn ? '/admin' : '/admin/login'} className="icon-btn login-btn" title={signedIn ? t('dashboard') : t('login')} aria-label={signedIn ? t('dashboard') : t('login')}>
                  {signedIn && p.avatar_url ? <img className="dashboard-avatar" src={p.avatar_url} alt="" /> : <LayoutDashboard size={17} />}
                </Link>
              )}
              <Link to="/work-with-me" className="btn btn-ink btn-sm wwm">{t('nav.workWithMe')}</Link>
              <button className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label={t('nav.menu')} aria-expanded={menu}><Menu size={18} /></button>
            </div>
          </div>
        </header>

        <main id="main" key={pathname} className="page">
          <Outlet />
        </main>

        <footer className="footer">
          <div className="wrap footer-grid">
            <div className="f-brand">
              <Link to="/" className="brand">
                {brandMark}
                <span className="brand-txt"><b><span className="full">{p.full_name}</span><span className="short">{p.short_name}</span></b><small>{tp(p, 'title')}</small></span>
              </Link>
              <p>{tp(p, 'tagline')}</p>
            </div>
            <div>
              <h4>{t('footer.pages')}</h4>
              <ul>{PAGES.map((n) => <li key={n.to}><Link to={n.to}>{t(`nav.${n.key}`)}</Link></li>)}</ul>
            </div>
            <div>
              <h4>{t('footer.contact')}</h4>
              <ul>
                <li><a href={waLink(p)} target="_blank" rel="noopener"><MessageCircle size={15} /> WhatsApp</a></li>
                <li><a href={`tel:${digits(p.phone)}`}><Phone size={15} /> {prettyPhone(p.phone)}</a></li>
                <li><a href={`mailto:${p.email}`}><Mail size={15} /> {t('footer.emailMe')}</a></li>
                {p.company_email && <li><a href={`mailto:${p.company_email}`}><Mail size={15} /> {p.company_email}</a></li>}
              </ul>
            </div>
            <div>
              <h4>{t('footer.company')}</h4>
              <a className="f-company" href={p.company_url} target="_blank" rel="noopener">
                <CompanyMark p={p} size={34} />
                <span><b>{p.company_name}</b><small>{host(p.company_url)} <ArrowUpRight size={13} /></small></span>
              </a>
            </div>
          </div>
          <div className="wrap footer-langs"><LangButtons /></div>
          <div className="wrap footer-bottom">
            <span>© {new Date().getFullYear()} {p.full_name}. {t('footer.rights')}</span>
            <span className="fb-right">{t('footer.madeIn', { place })}
              {showDashboardLink && <Link to="/admin" className="f-login"><Lock size={13} /> {t('dashboard')}</Link>}
            </span>
          </div>
        </footer>

        <nav className="tabbar" aria-label="Pages" style={{ '--n': TABS.length + 1, '--x': menu || tabIndex < 0 ? TABS.length : tabIndex }}>
          <span className="tab-ind" aria-hidden="true" />
          {TABS.map((to) => {
            const pg = PAGES.find((x) => x.to === to); const I = pg.icon;
            return (
              <NavLink key={to} to={to} end={pg.end} onClick={tapFeedback} className={({ isActive }) => (isActive && !menu ? 'on' : '')}>
                <span className="tab-ic"><I size={21} /></span><span>{t(`nav.${pg.key}`)}</span>
              </NavLink>
            );
          })}
          <button className={tabIndex < 0 || menu ? 'on' : ''} onClick={() => { tapFeedback(); setMenu(true); }} aria-expanded={menu}>
            <span className="tab-ic"><MoreHorizontal size={21} /></span><span>{t('nav.more')}</span>
          </button>
        </nav>
        <MenuSheet open={menu} onClose={() => setMenu(false)} theme={theme} toggleTheme={toggleTheme} signedIn={signedIn} showLogin={showDashboardLink} />
        <FloatingContact fab={look.fab} t={t} links={{ wa: waLink(p), tel: `tel:${digits(p.phone)}`, mail: `mailto:${p.email}` }} />
        <BackToTop label={t('backTop')} />
        {toastNode}
      </div>
    </DataCtx.Provider>
  );
}

export default function Layout() {
  return <LangProvider><Shell /></LangProvider>;
}
