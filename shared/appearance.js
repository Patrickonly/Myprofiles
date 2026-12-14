// Website look, set from Admin → Appearance and Admin → Home page.
// Shared by the backend (to paint the right colours before the page loads)
// and the frontend/admin (to apply changes live).

/** Sections of the home page, in their default order. Each can be switched
 *  off, moved up or down, and given its own heading in Admin → Home page. */
export const HOME_SECTIONS = [
  { key: 'stats', label: 'Numbers strip', hint: 'Short figures: years, systems, designs…' },
  { key: 'partners', label: 'Worked with (logos)', hint: 'Companies and organisations you worked with' },
  { key: 'work', label: 'Selected work', hint: 'Your work, with a tab for each work category' },
  { key: 'services', label: 'Services', hint: 'What you can do for clients' },
  { key: 'story', label: 'My story & journey', hint: 'How it started, with the timeline' },
  { key: 'awards', label: 'Awards & education', hint: 'Graduations, awards and certificates, with photos' },
  { key: 'writing', label: 'Writing: start here', hint: 'Your featured articles' },
  { key: 'skills', label: 'Tools & technologies', hint: 'Your skills, grouped' },
  { key: 'mentors', label: 'Acknowledgements', hint: 'Mentors and people who helped you' },
  { key: 'company', label: 'Company', hint: 'Future Innovatech card' },
  { key: 'contact', label: 'Contact', hint: 'Ways to reach you, with the message form' },
  { key: 'explore', label: '“Get to know me” boxes', hint: 'Three links to About, Services and Work', off: true },
];

export const APPEARANCE_DEFAULTS = {
  version: 3,
  brand: '#00aeef',          // Future Innovatech cyan
  panel: 'brand',            // home card background in light mode: brand | navy | tint
  dark_tone: 'navy',         // dark mode background: navy | charcoal | black
  corners: 'soft',           // rounded | soft | sharp
  heading_font: 'newsreader', // newsreader | jakarta | sora | manrope | instrument | system
  body_font: 'inter',        // inter | jakarta | instrument | system
  text_size: 'normal',       // small | normal | large
  default_theme: 'system',   // system | light | dark
  default_lang: 'auto',      // auto | en | rw | fr | sw
  show: {
    photo: true, greeting: true, stack: true, badges: true, roles: true, login: false, mentors: true, company_card: true, cta: true,
    splash: true, // loading screen with the profile photo while the site opens
  },
  // Home page sections: order, on/off and optional custom heading (empty = default text)
  home_sections: HOME_SECTIONS.map((s) => ({ key: s.key, on: !s.off, title: '', sub: '' })),
  home_work_limit: 6,       // items shown per tab on the home page
  home_services_limit: 6,
  // Numbers strip. {projects}, {designs}, {services}, {skills} are counted automatically.
  stats: [
    { value: '2024', label: 'Building software since' },
    { value: '{projects}+', label: 'Live systems' },
    { value: '{designs}+', label: 'Design projects' },
    { value: '{services}', label: 'Services offered' },
  ],
  // Small floating badges around the systems card on the home page (up to 4)
  badges: [
    { icon: 'code', label: 'React & Node.js' },
    { icon: 'database', label: 'MySQL' },
    { icon: 'server', label: 'Linux servers' },
    { icon: 'smartphone', label: 'Mobile apps' },
  ],
  // Floating contact button on every page
  fab: { enabled: true, side: 'right', whatsapp: true, call: true, email: true },
  // Share bar on articles and Acknowledgements. `custom` are extra buttons:
  // { label, url } where the url may contain {url} (this page) and {title}.
  share: {
    enabled: true, linkedin: true, whatsapp: true, x: true, facebook: true, telegram: false, email: true, copy: true,
    custom: [],
  },
};

/** Built-in share buttons, in the order they show */
export const SHARE_BUTTONS = [
  ['linkedin', 'LinkedIn'], ['whatsapp', 'WhatsApp'], ['x', 'X'], ['facebook', 'Facebook'],
  ['telegram', 'Telegram'], ['email', 'Email'], ['copy', 'Copy link'],
];

/** Only web or mail links are allowed for custom share buttons */
export const safeShareUrl = (u) => /^(https?:\/\/|mailto:)/i.test(String(u || '').trim());

function normalizeShare(s) {
  const out = { ...APPEARANCE_DEFAULTS.share, ...(s || {}) };
  for (const [k] of SHARE_BUTTONS) out[k] = !!out[k];
  out.enabled = !!out.enabled;
  out.custom = (Array.isArray(s?.custom) ? s.custom : [])
    .filter((c) => c && String(c.label || '').trim() && safeShareUrl(c.url))
    .slice(0, 8)
    .map((c) => ({ label: String(c.label).trim().slice(0, 30), url: String(c.url).trim().slice(0, 500) }));
  return out;
}

export const BRAND_PRESETS = [
  ['Future Innovatech cyan', '#00aeef'], ['Royal blue', '#2563eb'], ['Emerald', '#10b981'], ['Purple', '#7c3aed'],
  ['Orange', '#f97316'], ['Rwanda green', '#20603d'], ['Crimson', '#e11d48'], ['Navy', '#1e3a8a'],
];

export const HEADING_FONTS = [
  ['newsreader', 'Newsreader', 'Editorial serif, calm and confident'],
  ['jakarta', 'Plus Jakarta Sans', 'Modern, professional'], ['sora', 'Sora', 'Technical, wide'],
  ['manrope', 'Manrope', 'Clean, geometric'], ['instrument', 'Instrument Sans', 'Classic, compact'], ['system', 'Device font', 'Fastest'],
];
export const BODY_FONTS = [
  ['inter', 'Inter', 'Very easy to read'], ['jakarta', 'Plus Jakarta Sans', 'Friendly'],
  ['instrument', 'Instrument Sans', 'Compact'], ['system', 'Device font', 'Fastest'],
];

const FONTS = {
  newsreader: "'Newsreader Variable'",
  jakarta: "'Plus Jakarta Sans Variable'", sora: "'Sora Variable'", manrope: "'Manrope Variable'",
  instrument: "'Instrument Sans Variable'", inter: "'Inter Variable'", system: 'system-ui',
};
const SIZES = { small: '15px', normal: '16px', large: '17.5px' };
const CORNERS = { rounded: [1, '999px'], soft: [0.75, '12px'], sharp: [0.3, '6px'] };

function mergeSections(saved) {
  const known = new Map(HOME_SECTIONS.map((s) => [s.key, s]));
  const out = [];
  for (const s of Array.isArray(saved) ? saved : []) {
    if (s && known.has(s.key) && !out.some((o) => o.key === s.key)) out.push({ key: s.key, on: s.on !== false, title: s.title || '', sub: s.sub || '' });
  }
  // New sections go in at their default place (after the section that comes before them)
  HOME_SECTIONS.forEach((s, i) => {
    if (out.some((o) => o.key === s.key)) return;
    const prev = HOME_SECTIONS.slice(0, i).reverse().find((p) => out.some((o) => o.key === p.key));
    const at = prev ? out.findIndex((o) => o.key === prev.key) + 1 : 0;
    out.splice(at, 0, { key: s.key, on: !s.off, title: '', sub: '' });
  });
  return out;
}

export function normalize(a) {
  const x = { ...APPEARANCE_DEFAULTS, ...(a || {}) };
  // Sites saved before version 2 move to the new, more readable fonts once
  // Sites saved before version 3 move once to the new editorial heading font
  if (!a?.version || a.version < 3) { x.heading_font = APPEARANCE_DEFAULTS.heading_font; x.body_font = APPEARANCE_DEFAULTS.body_font; x.version = 3; }
  x.show = { ...APPEARANCE_DEFAULTS.show, ...((a && a.show) || {}) };
  x.fab = { ...APPEARANCE_DEFAULTS.fab, ...((a && a.fab) || {}) };
  x.share = normalizeShare(a?.share);
  x.badges = Array.isArray(a?.badges) ? a.badges.filter((b) => b && b.label).slice(0, 4) : APPEARANCE_DEFAULTS.badges;
  x.stats = Array.isArray(a?.stats) ? a.stats.filter((b) => b && (b.value || b.label)).slice(0, 6) : APPEARANCE_DEFAULTS.stats;
  x.home_sections = mergeSections(a?.home_sections);
  x.home_work_limit = Math.min(24, Math.max(1, Number(x.home_work_limit) || 6));
  x.home_services_limit = Math.min(24, Math.max(1, Number(x.home_services_limit) || 6));
  if (!/^#[0-9a-f]{6}$/i.test(x.brand || '')) x.brand = APPEARANCE_DEFAULTS.brand;
  if (!FONTS[x.heading_font]) x.heading_font = APPEARANCE_DEFAULTS.heading_font;
  if (!FONTS[x.body_font]) x.body_font = APPEARANCE_DEFAULTS.body_font;
  if (!SIZES[x.text_size]) x.text_size = 'normal';
  return x;
}

// Readable text colour on top of the brand colour (dark navy or white)
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
export function inkFor(hex) {
  const L = lum(hex);
  return contrast(L, lum('#0a1a2b')) >= contrast(L, 1) ? '#0a1a2b' : '#ffffff';
}

export function cssVars(a) {
  const x = normalize(a);
  const [round, pill] = CORNERS[x.corners] || CORNERS.soft;
  return {
    '--brand': x.brand,
    '--brand-ink': inkFor(x.brand),
    '--round': String(round),
    '--pill': pill,
    '--heading-font': FONTS[x.heading_font],
    '--body-font': FONTS[x.body_font],
    '--base-size': SIZES[x.text_size],
  };
}

export function htmlAttrs(a) {
  const x = normalize(a);
  return { 'data-tone': x.dark_tone, 'data-panel': x.panel };
}

/** Browser only: apply to the page right away */
export function applyAppearance(a) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(cssVars(a))) root.style.setProperty(k, v);
  for (const [k, v] of Object.entries(htmlAttrs(a))) root.setAttribute(k, v);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && root.dataset.theme === 'light') meta.content = '#ffffff';
}
