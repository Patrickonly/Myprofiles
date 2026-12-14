import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageCircle, Mail, Phone, Copy, MapPin, User, Layers, Briefcase, CalendarDays, MonitorSmartphone, Palette, Sparkles, PenLine, Award, TrendingUp, GraduationCap, Code2, Database, Server } from 'lucide-react';
import Icon from '../components/Icon.jsx';
import Mock from '../components/Mock.jsx';
import { Img, CountUp } from '../components/Motion.jsx';
import { useLang } from '../i18n/index.jsx';
import { ToastCtx } from './Layout.jsx';
import {
  useData, useShow, useLook, useSeo, CompanyMark, PageHead, SecHead, CtaBand, ContactForm, Dialog, Lightbox,
  waLink, prettyPhone, digits, host, initials, greetingKey,
} from './shared.jsx';
import { Partners, MilestoneCards, PostCard, AckCards, SeeAll } from './more-pages.jsx';

function useCopyEmail() {
  const { t } = useLang();
  return async (email) => {
    try { await navigator.clipboard.writeText(email); ToastCtx.show(t('emailCopied')); }
    catch { location.href = `mailto:${email}`; }
  };
}

/* ───────── Building blocks shared by the home page and the inner pages ───────── */

export function ServiceCards({ services }) {
  const { tr } = useLang();
  return (
    <ul className="svc-grid">
      {services.map((s) => (
        <li key={s.id} className="svc-card">
          <span className="svc-ic"><Icon name={s.icon} size={22} /></span>
          <h3>{tr(s, 'title')}</h3>
          <p>{tr(s, 'description')}</p>
        </li>
      ))}
    </ul>
  );
}

export function SkillGroups({ groups }) {
  const { t } = useLang();
  return (
    <div className="tool-grid">
      {groups.map(({ category, source, items }, index) => {
        const key = String(source || '').toLowerCase();
        const ToolIcon = key.includes('front') ? MonitorSmartphone
          : key.includes('back') ? Code2
            : key.includes('database') || key.includes('devops') ? Database
              : key.includes('infrastructure') || key.includes('server') ? Server
                : key.includes('design') || key.includes('management') ? Palette
                  : Sparkles;
        return (
          <article key={category} className={`tool-card tone-${index % 4}`}>
            <header className="tool-card-head">
              <span className="tool-icon" aria-hidden="true"><ToolIcon size={21} strokeWidth={1.8} /></span>
              <div className="tool-card-title">
                <h3>{category}</h3>
                <span className="tool-count">{t('skillsPage.count', { n: items.length })}</span>
              </div>
            </header>
            <ul className="tool-tags" aria-label={`${category} skills`}>
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        );
      })}
    </div>
  );
}

function useSkillGroups() {
  const { skills } = useData();
  const { tr } = useLang();
  return useMemo(() => {
    const groups = new Map();
    skills.forEach((s) => {
      const category = tr(s, 'category');
      const group = groups.get(category) || { category, source: s.category, items: [] };
      group.items.push(tr(s, 'name'));
      groups.set(category, group);
    });
    return [...groups.values()];
  }, [skills, tr]);
}

function Timeline({ journey }) {
  const { tr } = useLang();
  return (
    <ol className="timeline">
      {journey.map((j) => (
        <li key={j.id}><span className="tl-year">{tr(j, 'year_label')}</span><h3>{tr(j, 'title')}</h3><p>{tr(j, 'description')}</p></li>
      ))}
    </ol>
  );
}

function CompanyCard({ p }) {
  const { t, tp } = useLang();
  return (
    <div className="company-card">
      <CompanyMark p={p} size={64} />
      <div className="cc-txt"><small>{tp(p, 'company_role')}</small><h2>{p.company_name}</h2><p>{tp(p, 'company_blurb')}</p></div>
      <a className="btn btn-primary" href={p.company_url} target="_blank" rel="noopener">{t('visit', { site: host(p.company_url) })} <ArrowUpRight size={17} /></a>
    </div>
  );
}

function ContactReach({ p }) {
  const { t, tp } = useLang();
  const copyEmail = useCopyEmail();
  return (
    <div className="reach">
      <a href={waLink(p)} target="_blank" rel="noopener" className="reach-item wa"><span className="r-ic"><MessageCircle size={20} /></span><span><small>{t('waFast')}</small><b>{prettyPhone(p.whatsapp || p.phone)}</b></span><ArrowUpRight size={18} className="go" /></a>
      <a href={`tel:${digits(p.phone)}`} className="reach-item"><span className="r-ic"><Phone size={20} /></span><span><small>{t('call')}</small><b>{prettyPhone(p.phone)}</b></span><ArrowUpRight size={18} className="go" /></a>
      <div className="reach-row">
        <a href={`mailto:${p.email}`} className="reach-item"><span className="r-ic"><Mail size={20} /></span><span><small>{t('email')}</small><b>{p.email}</b></span><ArrowUpRight size={18} className="go" /></a>
        <button className="copy-btn" onClick={() => copyEmail(p.email)} aria-label={t('copyEmail')} title={t('copyEmail')}><Copy size={18} /></button>
      </div>
      {p.company_email && (
        <div className="reach-row">
          <a href={`mailto:${p.company_email}`} className="reach-item"><span className="r-ic"><Mail size={20} /></span><span><small>{p.company_name}</small><b>{p.company_email}</b></span><ArrowUpRight size={18} className="go" /></a>
          <button className="copy-btn" onClick={() => copyEmail(p.company_email)} aria-label={t('copyEmail')} title={t('copyEmail')}><Copy size={18} /></button>
        </div>
      )}
      <div className="reach-note"><MapPin size={16} /> {t('basedNote', { place: tp(p, 'location') })}</div>
    </div>
  );
}

/* ───────── Work: one tab per work category (added and switched on/off in the admin) ───────── */
function WorkCard({ pr }) {
  const { t, tr } = useLang();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const hasLiveLink = Boolean(pr.url?.trim()) && Number(pr.link_enabled ?? 1) !== 0;
  return (
    <>
      <article
        className="work-card"
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={tr(pr, 'title')}
        onClick={() => setDetailsOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setDetailsOpen(true);
          }
        }}
      >
        <div className="wc-shot">
          <div className="deck-bar"><i /><i /><i /><span>{hasLiveLink ? host(pr.url) : tr(pr, 'title')}</span></div>
          <div className="wc-body">{pr.image_url ? <Img src={pr.image_url} alt="" loading="lazy" /> : <Mock project={pr} />}</div>
        </div>
        <div className="wc-info">
          <h3>{tr(pr, 'title')}</h3>
          <p>{tr(pr, 'description')}</p>
          <div className="wc-foot">
            <span className="tags">{(pr.tags || '').split(',').filter(Boolean).map((x) => <i key={x}>{x.trim()}</i>)}</span>
            <span className="wc-go" aria-hidden="true"><ArrowRight size={18} /></span>
          </div>
        </div>
      </article>
      {detailsOpen && (
        <Dialog onClose={() => setDetailsOpen(false)} label={tr(pr, 'title')} head={<div><h2>{tr(pr, 'title')}</h2>{hasLiveLink && <small>{host(pr.url)}</small>}</div>}>
          {pr.image_url && <div className="project-detail-image"><img src={pr.image_url} alt={tr(pr, 'title')} /></div>}
          {tr(pr, 'description') && <p>{tr(pr, 'description')}</p>}
          {!!pr.tags && <div className="tags project-detail-tags">{pr.tags.split(',').filter(Boolean).map((x) => <i key={x}>{x.trim()}</i>)}</div>}
          {hasLiveLink && <a className="btn btn-primary" href={pr.url} target="_blank" rel="noopener">{t('visit', { site: host(pr.url) })} <ArrowUpRight size={17} /></a>}
        </Dialog>
      )}
    </>
  );
}

/** Tabs + items. On the Work page the open tab is kept in the link (?tab=2). */
function WorkBrowser({ limit, urlTab }) {
  const { projects, designs, categories } = useData();
  const { t, tr } = useLang();
  const [params, setParams] = useSearchParams();
  const tabs = useMemo(() => (categories || []).map((c) => ({
    ...c, items: (c.kind === 'gallery' ? designs : projects).filter((x) => Number(x.category_id) === Number(c.id)),
  })).filter((c) => c.items.length), [categories, projects, designs]);
  const [local, setLocal] = useState(null);
  const want = urlTab ? Number(params.get('tab')) : local;
  const cur = tabs.find((c) => Number(c.id) === want) || tabs[0];
  const [lightbox, setLightbox] = useState(-1);
  const pick = (id) => {
    setLightbox(-1);
    if (urlTab) setParams({ tab: String(id) }, { replace: true, preventScrollReset: true }); else setLocal(id);
  };
  if (!cur) return <p className="empty-note">{t('noItems')}</p>;
  const items = limit ? cur.items.slice(0, limit) : cur.items;
  const more = limit && cur.items.length > limit;

  return (
    <div className="work-browser">
      {tabs.length > 1 && (
        <div className="tabs" role="tablist" aria-label={t('nav.work')}>
          {tabs.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === cur.id} className={c.id === cur.id ? 'on' : ''} onClick={() => pick(c.id)}>
              {tr(c, 'name')}<em>{c.items.length}</em>
            </button>
          ))}
        </div>
      )}
      {cur.kind === 'gallery' ? (
        <div className="designs" key={cur.id}>
          {items.map((d, i) => (
            <figure key={d.id} className="design" onClick={() => setLightbox(i)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setLightbox(i)}>
              <div className="d-img"><Img src={d.image_url} alt={`${tr(d, 'title')}: ${tr(d, 'description')}`} loading="lazy" width="600" height="750" /></div>
              <figcaption><b>{tr(d, 'title')}</b><span>{tr(d, 'description')}</span></figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="work-grid" key={cur.id}>{items.map((pr) => <WorkCard key={pr.id} pr={pr} />)}</div>
      )}
      {more && (
        <div className="more-row"><Link to={`/work?tab=${cur.id}`} className="btn btn-line">{t('seeAll')}: {tr(cur, 'name')} ({cur.items.length}) <ArrowRight size={17} /></Link></div>
      )}
      {cur.kind === 'gallery' && (
        <Lightbox list={items.map((d) => ({ src: d.image_url, alt: tr(d, 'title'), d }))} index={lightbox} setIndex={setLightbox}
          caption={(x) => <><b>{tr(x.d, 'title')}</b>, {tr(x.d, 'description')}</>} />
      )}
    </div>
  );
}

/* ═════════════ HOME ═════════════ */
const fillStat = (v, n) => String(v || '').replace(/\{(projects|designs|services|skills|posts|awards)\}/g, (_, k) => n[k] ?? 0);

// Icon for each number, from what it counts ({projects}, {services}…) or a year
const STAT_ICON = { projects: MonitorSmartphone, designs: Palette, services: Layers, skills: Sparkles, posts: PenLine, awards: Award };
const statIcon = (s) => {
  const key = String(s.raw || '').match(/\{(\w+)\}/)?.[1];
  if (STAT_ICON[key]) return STAT_ICON[key];
  if (/^\d{4}$/.test(s.value)) return CalendarDays;
  return TrendingUp;
};

function StatsStrip({ stats }) {
  return (
    <section className="stats-strip" aria-label="Numbers">
      <div className="wrap">
        <div className="stats-in" style={{ '--n': stats.length }}>
          {stats.map((s, i) => {
            const I = statIcon(s);
            return (
              <div key={i} className="stat-item">
                <span className="stat-ic" aria-hidden="true"><I size={20} strokeWidth={1.8} /></span>
                <div className="stat-txt">
                  {/^\d{4}$/.test(s.value) ? <b>{s.value}</b> : <CountUp value={s.value} />}
                  <span>{s.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** The big statement, revealed word by word once when the page opens */
function Headline({ text }) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  return <p className="headline" aria-label={text}>{words.map((w, i) => <span key={i} aria-hidden="true"><span className="w" style={{ '--i': i }}>{w}</span>{i < words.length - 1 ? ' ' : ''}</span>)}</p>;
}

function Portrait({ p, show }) {
  const { t, tp } = useLang();
  const ref = useRef(null);
  // The colour block behind the photo drifts a little with the mouse (computers only)
  const onMove = (e) => {
    const el = ref.current; if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const reset = () => { ref.current?.style.setProperty('--mx', 0); ref.current?.style.setProperty('--my', 0); };
  return (
    <figure className="portrait" ref={ref} onPointerMove={onMove} onPointerLeave={reset}>
      <div className="portrait-frame">
        <span className="portrait-block" aria-hidden="true" />
        <div className="portrait-img">
          {show.photo && p.avatar_url ? <img src={p.avatar_url} alt={p.full_name} fetchPriority="high" /> : <span className="portrait-empty" aria-hidden="true">{initials(p.short_name || p.full_name)}</span>}
        </div>
      </div>
      <figcaption>{t('photoCaption', { name: p.full_name, place: tp(p, 'location') })}</figcaption>
    </figure>
  );
}

export function HomePage() {
  const data = useData();
  const { profile: p, services, skills, journey, mentors, categories, posts, milestones, partners } = data;
  const inCat = (x) => (categories || []).some((c) => Number(c.id) === Number(x.category_id));
  const projects = data.projects.filter(inCat);
  const designs = data.designs.filter(inCat);
  const { t, tp } = useLang();
  useSeo(`${p.full_name}: ${tp(p, 'title')}, ${tp(p, 'company_role')} ${p.company_name}`, tp(p, 'seo_description'));
  const show = useShow();
  const look = useLook();
  const groups = useSkillGroups();
  const roles = (tp(p, 'roles') || []).filter(Boolean);
  const counts = { projects: projects.length, designs: designs.length, services: services.length, skills: skills.length, posts: posts.length, awards: milestones.length };
  const text = (s) => ({ title: s.title || t(`sec.${s.key}`), sub: s.sub || t(`sec.${s.key}Sub`) });
  const featured = (posts.filter((x) => Number(x.featured)).length ? posts.filter((x) => Number(x.featured)) : posts).slice(0, 3);

  // Each section the admin switched on, in the admin's order
  const sections = look.home_sections.filter((s) => s.on).map((s) => {
    const { title, sub } = text(s);
    switch (s.key) {
      case 'stats':
        // Numbers that come out as 0 (e.g. no design projects yet) are left out instead of showing "0+"
        const shownStats = look.stats.map((x) => ({ ...x, raw: x.value, value: fillStat(x.value, counts) })).filter((x) => !/^\s*0\s*\+?\s*$/.test(x.value));
        return shownStats.length ? <StatsStrip key="stats" stats={shownStats} /> : null;
      case 'partners':
        return partners.length ? (
          <section key="partners" className="section tight">
            <div className="wrap"><SecHead title={title} sub={sub} /><Partners list={partners} /></div>
          </section>
        ) : null;
      case 'work':
        return (
          <section key="work" id="work" className="section">
            <div className="wrap">
              <SecHead title={title} sub={sub}><SeeAll to="/work">{t('seeAllWork')}</SeeAll></SecHead>
              <WorkBrowser limit={look.home_work_limit} />
            </div>
          </section>
        );
      case 'services':
        return services.length ? (
          <section key="services" className="section tinted">
            <div className="wrap">
              <SecHead title={title} sub={sub}><SeeAll to="/services">{t('allServices', { n: services.length })}</SeeAll></SecHead>
              <ServiceCards services={services.slice(0, look.home_services_limit)} />
            </div>
          </section>
        ) : null;
      case 'story':
        return (
          <section key="story" className="section">
            <div className="wrap">
              <SecHead title={title} sub={sub} />
              <div className="story-grid">
                <div className="story-text">
                  <h3 className="story-lead">{tp(p, 'story_title')}</h3>
                  {(tp(p, 'story_text') || []).slice(0, 2).map((x, i) => <p key={i}>{x}</p>)}
                  <SeeAll to="/about">{t('readFull')}</SeeAll>
                </div>
                <Timeline journey={journey} />
              </div>
            </div>
          </section>
        );
      case 'awards':
        return milestones.length ? (
          <section key="awards" className="section tinted">
            <div className="wrap">
              <SecHead title={title} sub={sub}><SeeAll to="/awards">{t('seeAll')}</SeeAll></SecHead>
              <MilestoneCards list={milestones.slice(0, 4)} />
            </div>
          </section>
        ) : null;
      case 'writing':
        return featured.length ? (
          <section key="writing" className="section">
            <div className="wrap">
              <SecHead title={title} sub={sub}><SeeAll to="/writing">{t('seeAll')}</SeeAll></SecHead>
              <div className="featured">{featured.map((x) => <PostCard key={x.id} post={x} />)}</div>
            </div>
          </section>
        ) : null;
      case 'skills':
        return groups.length ? (
          <section key="skills" className="section tinted">
            <div className="wrap"><SecHead title={title} sub={sub} /><SkillGroups groups={groups} /></div>
          </section>
        ) : null;
      case 'mentors':
        return mentors.length ? (
          <section key="mentors" className="section">
            <div className="wrap">
              <SecHead title={s.title || t('sec.thanks')} sub={s.sub || t('sec.thanksSub')}><SeeAll to="/acknowledgements">{t('seeAll')}</SeeAll></SecHead>
              <AckCards list={mentors.slice(0, 4)} />
            </div>
          </section>
        ) : null;
      case 'company':
        return (
          <section key="company" className="section pt0">
            <div className="wrap">{s.title && <SecHead title={title} sub={sub} />}<CompanyCard p={p} /></div>
          </section>
        );
      case 'contact':
        return (
          <section key="contact" id="contact" className="section tinted">
            <div className="wrap">
              <SecHead title={title} sub={sub} />
              <div className="contact-grid"><ContactReach p={p} /><ContactForm /></div>
            </div>
          </section>
        );
      case 'explore':
        return (
          <section key="explore" className="section">
            <div className="wrap">
              <SecHead title={title} sub={sub} />
              <ul className="svc-grid">
                <li className="svc-card"><span className="svc-ic"><User size={22} /></span><h3>{t('aboutMe')}</h3><p>{t('aboutTile')}</p><SeeAll to="/about">{t('readStory')}</SeeAll></li>
                <li className="svc-card"><span className="svc-ic"><Layers size={22} /></span><h3>{t('nav.services')}</h3><p>{t('servicesTile', { n: services.length })}</p><SeeAll to="/services">{t('seeServices')}</SeeAll></li>
                <li className="svc-card"><span className="svc-ic"><Briefcase size={22} /></span><h3>{t('nav.work')}</h3><p>{t('workTile', { n: projects.length })}</p><SeeAll to="/work">{t('browseWork')}</SeeAll></li>
              </ul>
            </div>
          </section>
        );
      default: return null;
    }
  });
  const contactOn = look.home_sections.some((s) => s.key === 'contact' && s.on);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            {show.greeting && <p className="welcome ld" style={{ '--i': 0 }}>{t('greet.' + greetingKey())}. {t('welcome')}</p>}
            <h1 className="hero-name ld" style={{ '--i': 1 }}>{p.full_name}</h1>
            <p className="hero-title ld" style={{ '--i': 2 }}>
              {tp(p, 'title')}
            </p>
            <Headline text={tp(p, 'headline') || tp(p, 'tagline')} />
            {tp(p, 'headline') && <p className="lead ld" style={{ '--i': 6 }}>{tp(p, 'tagline')}</p>}
            <div className="cta-row ld" style={{ '--i': 7 }}>
              <Link to="/work" className="btn btn-ink">{t('seeTheWork')}</Link>
              <Link to="/work-with-me" className="btn btn-line">{t('workWithMe')} <ArrowRight size={17} /></Link>
            </div>
            {show.roles && roles.length > 0 && (
              <div className="roles-block ld" style={{ '--i': 8 }}>
                <small>{t('currentRoles')}</small>
                <ul>{roles.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            )}
          </div>
          <Portrait p={p} show={show} />
        </div>
      </section>

      {sections}

      {!contactOn && <CtaBand />}
    </>
  );
}

/* ═════════════ ABOUT ═════════════ */
export function AboutPage() {
  const { profile: p, journey } = useData();
  const { t, tp } = useLang();
  const copyEmail = useCopyEmail();
  const show = useShow();
  const groups = useSkillGroups();
  useSeo(t('seo.about', { name: p.full_name }), `${p.full_name}: ${tp(p, 'story_title')}. ${tp(p, 'company_role')}, ${p.company_name}.`);
  return (
    <>
      <PageHead crumb={t('nav.about')} title={t('aboutMe')} intro={tp(p, 'headline') || tp(p, 'tagline')} />

      <section className="section first">
        <div className="wrap about-grid">
          <div className="prose">{(tp(p, 'about') || []).map((x, i) => <p key={i}>{x}</p>)}</div>
          <aside className="profile-card">
            <div className="pc-top">
              {p.avatar_url ? <img className="pc-photo" src={p.avatar_url} alt={p.full_name} /> : <span className="pc-photo">{initials(p.short_name || p.full_name)}</span>}
              <div><b>{p.full_name}</b><span>{tp(p, 'title')}</span></div>
            </div>
            <dl>
              <div><dt>{t('role')}</dt><dd>{tp(p, 'company_role')}, <a href={p.company_url} target="_blank" rel="noopener">{p.company_name}</a></dd></div>
              <div><dt>{t('basedIn')}</dt><dd><MapPin size={14} /> {tp(p, 'location')}</dd></div>
              <div><dt>{t('email')}</dt><dd><a href={`mailto:${p.email}`}>{p.email}</a><button className="mini-btn" onClick={() => copyEmail(p.email)} aria-label={t('copyEmail')} title={t('copyEmail')}><Copy size={13} /></button></dd></div>
              {p.company_email && <div><dt>{p.company_name}</dt><dd><a href={`mailto:${p.company_email}`}>{p.company_email}</a><button className="mini-btn" onClick={() => copyEmail(p.company_email)} aria-label={t('copyEmail')} title={t('copyEmail')}><Copy size={13} /></button></dd></div>}
              <div><dt>{t('phone')}</dt><dd><a href={`tel:${digits(p.phone)}`}>{prettyPhone(p.phone)}</a></dd></div>
            </dl>
            <a href={waLink(p)} className="btn btn-primary block" target="_blank" rel="noopener"><MessageCircle size={17} /> {t('chatWa')}</a>
          </aside>
        </div>
      </section>

      <section className="section tinted">
        <div className="wrap story-grid">
          <div className="story-text">
            <h2>{tp(p, 'story_title')}</h2>
            {(tp(p, 'story_text') || []).map((x, i) => <p key={i}>{x}</p>)}
            <SeeAll to="/acknowledgements">{t('sec.thanks')}</SeeAll>
          </div>
          <Timeline journey={journey} />
        </div>
      </section>

      {groups.length > 0 && (
        <section className="section">
          <div className="wrap"><SecHead title={t('tools')} sub={t('sec.skillsSub')} /><SkillGroups groups={groups} /></div>
        </section>
      )}

      {show.company_card && <section className="section pt0"><div className="wrap"><CompanyCard p={p} /></div></section>}

      <CtaBand />
    </>
  );
}

/* ═════════════ SERVICES ═════════════ */
export function ServicesPage() {
  const { profile: p, services } = useData();
  const { t } = useLang();
  useSeo(t('seo.services', { name: p.full_name }), t('servicesIntro'));
  const groups = useSkillGroups();
  return (
    <>
      <PageHead crumb={t('nav.services')} title={t('servicesTitle')} intro={t('servicesIntro')} />
      <section className="section first"><div className="wrap"><ServiceCards services={services} /></div></section>
      <section className="section tinted">
        <div className="wrap"><SecHead title={t('tools')} sub={t('sec.skillsSub')} /><SkillGroups groups={groups} /></div>
      </section>
      <CtaBand />
    </>
  );
}

/* ═════════════ SKILLS & KNOWLEDGE ═════════════ */
// "Advanced Diploma (A1) in Information Technology" → level "A1"
const levelOf = (title) => String(title || '').match(/\((A\d)\)/i)?.[1]?.toUpperCase() || '';

export function SkillsPage() {
  const { profile: p, milestones } = useData();
  const { t, tr } = useLang();
  useSeo(`${t('skillsPage.title')}: ${p.full_name}`, t('skillsPage.intro'));
  const groups = useSkillGroups();
  const education = milestones.filter((m) => m.kind === 'education');
  return (
    <>
      <PageHead crumb={t('nav.skills')} title={t('skillsPage.title')} intro={t('skillsPage.intro')} />
      {education.length > 0 && (
        <section className="section first">
          <div className="wrap">
            <SecHead title={t('skillsPage.education')} sub={t('skillsPage.educationSub')}><SeeAll to="/awards">{t('skillsPage.allEducation')}</SeeAll></SecHead>
            <ol className="edu-list">
              {education.map((m) => {
                const lv = levelOf(m.title);
                return (
                  <li key={m.id} className="edu-item">
                    <span className={`edu-level ${lv ? '' : 'icon'}`} aria-hidden="true">{lv || <GraduationCap size={22} />}</span>
                    <div className="edu-txt">
                      <h3>{tr(m, 'title')}</h3>
                      {(tr(m, 'org') || m.date_label) && <small>{[tr(m, 'org'), tr(m, 'date_label')].filter(Boolean).join(' · ')}</small>}
                      {tr(m, 'summary') && <p>{tr(m, 'summary')}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}
      {groups.length > 0 && (
        <section className={`section ${education.length ? 'tinted' : 'first'}`}>
          <div className="wrap">
            <SecHead title={t('skillsPage.tools')} sub={t('skillsPage.toolsSub')} />
            <SkillGroups groups={groups} />
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}

/* ═════════════ WORK ═════════════ */
export function WorkPage() {
  const { profile: p } = useData();
  const { t } = useLang();
  useSeo(t('seo.work', { name: p.full_name }), t('workIntro'));
  return (
    <>
      <PageHead crumb={t('nav.work')} title={t('workTitle')} intro={t('workIntro')} />
      <section className="section first"><div className="wrap"><WorkBrowser urlTab /></div></section>
      <CtaBand />
    </>
  );
}

/* ═════════════ WORK WITH ME (contact) ═════════════ */
export function ContactPage() {
  const { profile: p, services } = useData();
  const { t } = useLang();
  useSeo(`${t('wwm.title')}: ${p.full_name}`, t('wwm.intro'));
  return (
    <>
      <PageHead crumb={t('nav.workWithMe')} title={t('wwm.title')} intro={t('wwm.intro')}>
        <p className="contact-line">
          <span><span>{t('email')}:</span><a href={`mailto:${p.email}`}>{p.email}</a></span>
          <span><span>WhatsApp:</span><a href={waLink(p)} target="_blank" rel="noopener">{prettyPhone(p.whatsapp || p.phone)}</a></span>
          <span><span>{t('call')}:</span><a href={`tel:${digits(p.phone)}`}>{prettyPhone(p.phone)}</a></span>
        </p>
      </PageHead>
      {services.length > 0 && (
        <section className="section first">
          <div className="wrap">
            <SecHead title={t('wwm.help')} sub={t('servicesIntro')}><SeeAll to="/services">{t('allServices', { n: services.length })}</SeeAll></SecHead>
            <ServiceCards services={services.slice(0, 3)} />
          </div>
        </section>
      )}
      <section className="section tinted" id="contact">
        <div className="wrap">
          <SecHead title={t('wwm.contact')} sub={t('wwm.contactSub')} />
          <div className="contact-grid"><ContactReach p={p} /><ContactForm /></div>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { t } = useLang();
  useSeo(t('notFound.title'));
  return (
    <PageHead crumb="404" title={t('notFound.title')} intro={t('notFound.intro')}>
      <Link to="/" className="btn btn-ink">{t('notFound.home')}</Link>
    </PageHead>
  );
}
