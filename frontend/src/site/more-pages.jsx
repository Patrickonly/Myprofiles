import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, ArrowLeft, ArrowRight, GraduationCap, Award, BadgeCheck, Images, ExternalLink } from 'lucide-react';
import { Img } from '../components/Motion.jsx';
import { useLang } from '../i18n/index.jsx';
import { useData, useSeo, PageHead, SecHead, ShareBar, Dialog, Lightbox, CtaBand, initials, host } from './shared.jsx';

const paras = (s = '') => String(s).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const lines = (s = '') => String(s).split(/\n|,(?=\s*(?:https?:|\/))/).map((x) => x.trim()).filter(Boolean);

/** "2025-03-01" → "1 March 2025" in the visitor's language */
export function niceDate(d, lang) {
  if (!d) return '';
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d);
  if (!m) return d;
  const loc = { en: 'en-GB', fr: 'fr-FR', rw: 'en-GB', sw: 'sw' }[lang] || 'en-GB';
  try { return new Date(Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1))).toLocaleDateString(loc, { day: m[3] ? 'numeric' : undefined, month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch { return d; }
}

/* ═════════════ Worked with (logos) ═════════════ */
export function Partners({ list }) {
  const { tr } = useLang();
  return (
    <div className="partners">
      {list.map((x) => {
        const Tag = x.url ? 'a' : 'div';
        return (
          <Tag key={x.id} className="partner" {...(x.url ? { href: x.url, target: '_blank', rel: 'noopener', title: host(x.url) } : {})}>
            {x.logo_url ? <img src={x.logo_url} alt={x.name} loading="lazy" />
              : <span className="partner-txt"><b>{x.name}</b>{tr(x, 'note') && <small>{tr(x, 'note')}</small>}</span>}
          </Tag>
        );
      })}
    </div>
  );
}

/* ═════════════ Awards & education ═════════════ */
const KIND_ICON = { education: GraduationCap, award: Award, certificate: BadgeCheck };
const photosOf = (m) => [...new Set([m.image_url, ...lines(m.gallery)].filter(Boolean))];

/** Photo area of a card. With no photo, or when the photo fails to load, a clean placeholder shows instead. */
function CardMedia({ m, pics, I, onOpen }) {
  const { t, tr } = useLang();
  const [failed, setFailed] = useState(false);
  if (!pics.length || failed) {
    // Education cards show their level (A0, A1, A2) as the picture
    const level = (/\((A\d)\)/.exec(m.title || '') || [])[1];
    return (
      <div className="ms-media ms-placeholder" aria-hidden="true">
        {level ? <span className="ms-ph-level">{level}</span> : <span className="ms-ph-ic"><I size={30} strokeWidth={1.5} /></span>}
        <small>{level ? tr(m, 'org') || t('awards.education') : t('awards.noPhotos')}</small>
      </div>
    );
  }
  return (
    <button className="ms-media" onClick={onOpen} aria-label={t('awards.photos', { n: pics.length })}>
      <img src={pics[0]} alt={tr(m, 'title')} loading="lazy" onError={() => setFailed(true)} />
      <span className="ms-count"><Images size={14} /> {pics.length}</span>
      {pics.length > 1 && <span className="ms-strip" aria-hidden="true">{pics.slice(1, 4).map((s) => <img key={s} src={s} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />)}</span>}
    </button>
  );
}

export function MilestoneCards({ list }) {
  const { t, tr, lang } = useLang();
  const [view, setView] = useState({ m: null, i: -1 });
  const [read, setRead] = useState(null);
  return (
    <>
      <div className="ms-grid">
        {list.map((m) => {
          const pics = photosOf(m); const I = KIND_ICON[m.kind] || Award;
          const story = paras(tr(m, 'story'));
          return (
            <article key={m.id} className="ms-card">
              <CardMedia m={m} pics={pics} I={I} onOpen={() => setView({ m, i: 0 })} />
              <div className="ms-body">
                <div className="ms-meta">
                  <span className={`kind-chip ${m.kind}`}><I size={13} />{t(`awards.${m.kind}`) || m.kind}</span>
                  {m.date_label && <span>{niceDate(tr(m, 'date_label'), lang)}</span>}
                </div>
                <h3>{tr(m, 'title')}</h3>
                {tr(m, 'org') && <span className="ms-org">{tr(m, 'org')}</span>}
                {tr(m, 'result') && <span className="ms-result">{tr(m, 'result')}</span>}
                {tr(m, 'summary') && <p>{tr(m, 'summary')}</p>}
                <div className="ms-actions">
                  {pics.length > 0 && <button className="btn btn-line btn-sm ms-photos-btn" onClick={() => setView({ m, i: 0 })}><Images size={16} /> {t('awards.photos', { n: pics.length })}</button>}
                  {story.length > 0 && <button className="btn btn-line btn-sm" onClick={() => setRead(m)}>{t('awards.readMore')}</button>}
                  {m.link && <a className="btn btn-line btn-sm" href={m.link} target="_blank" rel="noopener"><ExternalLink size={15} /> {t('awards.visit')}</a>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {view.m && <Lightbox list={photosOf(view.m).map((src) => ({ src, alt: tr(view.m, 'title') }))} index={view.i}
        setIndex={(val) => setView((v) => { const i = typeof val === 'function' ? val(v.i) : val; return i < 0 ? { m: null, i: -1 } : { ...v, i }; })}
        caption={() => <b>{tr(view.m, 'title')}</b>} />}
      {read && (
        <Dialog onClose={() => setRead(null)} label={tr(read, 'title')}
          head={<><span className="ack-av">{(() => { const I = KIND_ICON[read.kind] || Award; return <I size={28} strokeWidth={1.5} />; })()}</span><div><h2>{tr(read, 'title')}</h2><small>{[tr(read, 'org'), niceDate(tr(read, 'date_label'), lang)].filter(Boolean).join(', ')}</small></div></>}>
          {paras(tr(read, 'story')).map((x, i) => <p key={i}>{x}</p>)}
        </Dialog>
      )}
    </>
  );
}

export function AwardsPage() {
  const { profile: p, milestones } = useData();
  const { t } = useLang();
  useSeo(`${t('awards.title')}: ${p.full_name}`, t('awards.intro'));
  const groups = ['education', 'award', 'certificate'].map((k) => [k, milestones.filter((m) => (m.kind || 'award') === k)]).filter(([, l]) => l.length);
  const other = milestones.filter((m) => !['education', 'award', 'certificate'].includes(m.kind));
  if (other.length) groups.push(['award', other]);
  return (
    <>
      <PageHead crumb={t('nav.awards')} title={t('awards.title')} intro={t('awards.intro')} />
      <section className="section first">
        <div className="wrap">
          {groups.length ? groups.map(([k, l]) => (
            <div className="ms-group" key={k}>
              <SecHead title={t(`awards.${k}`)} />
              <MilestoneCards list={l} />
            </div>
          )) : <p className="empty-note">{t('noItems')}</p>}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ═════════════ Writing ═════════════ */
export function PostCard({ post }) {
  const { t, tr } = useLang();
  return (
    <Link to={`/writing/${post.slug}`} className="post-card">
      {post.cover_url && <span className="cover"><Img src={post.cover_url} alt="" loading="lazy" /></span>}
      {post.series && <span className="series-tag">{tr(post, 'series')}</span>}
      <h3>{tr(post, 'title')}</h3>
      <p>{tr(post, 'excerpt')}</p>
      <span className="read"><span>{t('writing.min', { n: post.read_min || 2 })}</span><ArrowUpRight size={18} /></span>
    </Link>
  );
}

export function WritingPage() {
  const { profile: p, posts } = useData();
  const { t, tr, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const series = params.get('series') || '';
  useSeo(`${t('writing.title')}: ${p.full_name}`, t('writing.intro'));
  const counts = useMemo(() => {
    const c = {}; posts.forEach((x) => { if (x.series) c[x.series] = (c[x.series] || 0) + 1; }); return Object.entries(c);
  }, [posts]);
  const shown = series ? posts.filter((x) => x.series === series) : posts;
  const featured = posts.filter((x) => Number(x.featured)).slice(0, 3);
  const years = useMemo(() => {
    const g = new Map();
    shown.forEach((x) => { const y = (x.published_on || '').slice(0, 4) || '—'; if (!g.has(y)) g.set(y, []); g.get(y).push(x); });
    return [...g.entries()];
  }, [shown]);
  const pick = (s) => setParams(s ? { series: s } : {}, { replace: true, preventScrollReset: true });

  return (
    <>
      <PageHead crumb={t('nav.writing')} title={t('writing.title')} intro={t('writing.intro')}>
        {counts.length > 0 && (
          <div className="series-bar" role="tablist" aria-label={t('writing.title')}>
            <button className={`chip-btn ${!series ? 'on' : ''}`} onClick={() => pick('')} role="tab" aria-selected={!series}>{t('writing.all')}<em>{posts.length}</em></button>
            {counts.map(([s, n]) => <button key={s} className={`chip-btn ${series === s ? 'on' : ''}`} onClick={() => pick(s)} role="tab" aria-selected={series === s}>{s}<em>{n}</em></button>)}
          </div>
        )}
      </PageHead>
      {!series && featured.length > 0 && (
        <section className="section first">
          <div className="wrap">
            <SecHead title={t('writing.startHere')} sub={t('writing.startSub')} />
            <div className="featured">{featured.map((x) => <PostCard key={x.id} post={x} />)}</div>
          </div>
        </section>
      )}
      <section className={`section ${series || !featured.length ? 'first' : 'pt0'}`}>
        <div className="wrap">
          <p className="muted" style={{ margin: 0 }}>{t('writing.posts', { n: shown.length })}</p>
          {years.length ? years.map(([y, list]) => (
            <div className="year-group" key={y}>
              <h3>{y}</h3>
              <div>
                {list.map((x) => (
                  <article key={x.id} className="post-row">
                    <span className="when"><span>{niceDate(x.published_on, lang)}</span>{x.series && <span className="series-tag">{tr(x, 'series')}</span>}</span>
                    <h4><Link to={`/writing/${x.slug}`}>{tr(x, 'title')}</Link></h4>
                    <p>{tr(x, 'excerpt')}</p>
                    <span className="mins">{t('writing.min', { n: x.read_min || 2 })}</span>
                  </article>
                ))}
              </div>
            </div>
          )) : <p className="empty-note" style={{ marginTop: 24 }}>{t('writing.none')}</p>}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

export function PostPage() {
  const { slug } = useParams();
  const { profile: p, posts } = useData();
  const { t, tr, lang } = useLang();
  const i = posts.findIndex((x) => x.slug === slug);
  const post = posts[i];
  useSeo(post ? `${tr(post, 'title')}: ${p.full_name}` : t('notFound.title'), post ? tr(post, 'excerpt') : '');
  if (!post) {
    return (
      <PageHead crumb={t('nav.writing')} title={t('notFound.title')} intro={t('notFound.intro')}>
        <Link to="/writing" className="btn btn-ink"><ArrowLeft size={17} /> {t('writing.back')}</Link>
      </PageHead>
    );
  }
  const newer = posts[i - 1]; const older = posts[i + 1];
  return (
    <article>
      <header className="narrow article-head">
        <nav className="crumbs ld" aria-label="Breadcrumb"><Link to="/writing">{t('nav.writing')}</Link>{post.series && <><span aria-hidden="true">/</span><Link to={`/writing?series=${encodeURIComponent(post.series)}`}>{tr(post, 'series')}</Link></>}</nav>
        <h1 className="ld" style={{ '--i': 1 }}>{tr(post, 'title')}</h1>
        <div className="article-meta ld" style={{ '--i': 2 }}><span>{p.full_name}</span><span>{niceDate(post.published_on, lang)}</span><span>{t('writing.min', { n: post.read_min || 2 })}</span></div>
      </header>
      <div className="narrow ld" style={{ '--i': 3 }}>
        {post.cover_url && <div className="article-cover"><Img src={post.cover_url} alt="" /></div>}
        <div className="article-body">{paras(tr(post, 'body')).map((x, k) => <p key={k}>{x}</p>)}</div>
        <footer className="article-foot">
          <ShareBar title={tr(post, 'title')} />
          <nav className="post-nav" aria-label={t('writing.title')}>
            {older ? <Link to={`/writing/${older.slug}`}><small>{t('writing.prev')}</small><b>{tr(older, 'title')}</b></Link> : <span />}
            {newer ? <Link className="next" to={`/writing/${newer.slug}`}><small>{t('writing.next')}</small><b>{tr(newer, 'title')}</b></Link> : <span />}
          </nav>
          <Link to="/writing" className="text-link"><ArrowLeft size={16} /> {t('writing.back')}</Link>
        </footer>
      </div>
      <div style={{ height: 96 }} />
      <CtaBand />
    </article>
  );
}

/* ═════════════ Acknowledgements ═════════════ */
export function AckCards({ list }) {
  const { t, tr } = useLang();
  const [open, setOpen] = useState(null);
  const avatar = (m, cls = '') => <span className={`ack-av ${cls}`}>{m.photo_url ? <img src={m.photo_url} alt={m.name} loading="lazy" /> : initials(m.name).slice(0, 3)}</span>;
  return (
    <>
      <div className="ack-grid">
        {list.map((m) => (
          <article key={m.id} className="ack-card">
            {avatar(m, initials(m.name).length > 2 ? 'sm' : '')}
            <div className="ack-txt">
              <h3>{m.name}</h3>
              {(tr(m, 'subtitle') || tr(m, 'role')) && <small>{tr(m, 'subtitle') || tr(m, 'role')}</small>}
              <p>{tr(m, 'note')}</p>
              {(tr(m, 'story') || m.link) && <button className="btn btn-line btn-sm" onClick={() => setOpen(m)}>{t('thanks.readMore')}</button>}
            </div>
          </article>
        ))}
      </div>
      {open && (
        <Dialog onClose={() => setOpen(null)} label={open.name} head={<>{avatar(open)}<div><h2>{open.name}</h2><small>{tr(open, 'subtitle') || tr(open, 'role')}</small></div></>}>
          {paras(tr(open, 'story') || tr(open, 'note')).map((x, i) => <p key={i}>{x}</p>)}
          {open.link && <a className="text-link" href={open.link} target="_blank" rel="noopener">{host(open.link)} <ArrowUpRight size={16} /></a>}
        </Dialog>
      )}
    </>
  );
}

export const ACK_GROUPS = ['built_with', 'mentorship', 'recognition'];

export function ThanksPage() {
  const { profile: p, mentors } = useData();
  const { t } = useLang();
  useSeo(`${t('thanks.title')}: ${p.full_name}`, t('thanks.intro'));
  const groups = ACK_GROUPS.map((g) => [g, mentors.filter((m) => (m.group_key || 'mentorship') === g)]).filter(([, l]) => l.length);
  return (
    <>
      <PageHead eyebrow={t('thanks.eyebrow')} title={t('thanks.title')} intro={t('thanks.intro')}>
        <ShareBar title={`${t('thanks.title')}: ${p.full_name}`} />
      </PageHead>
      <section className="section first">
        <div className="wrap">
          {groups.map(([g, l]) => (
            <div className="ack-group" key={g}>
              <SecHead title={t(`thanks.${g}`)} sub={t(`thanks.${g}Sub`)} />
              <AckCards list={l} />
            </div>
          ))}
          {!groups.length && <p className="empty-note">{t('noItems')}</p>}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

export function SeeAll({ to, children }) {
  return <Link to={to} className="text-link">{children} <ArrowRight size={16} /></Link>;
}
