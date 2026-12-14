import { useId } from 'react';

// Small flag pictures for the language menu (drawn in SVG so they look the
// same on every phone and computer; emoji flags do not show on Windows).
// English: United Kingdom · Kinyarwanda: Rwanda · Français: France · Kiswahili: Tanzania

function Rwanda() {
  // 24-ray sun, as on the Rwandan flag
  const rays = Array.from({ length: 48 }, (_, i) => {
    const r = i % 2 ? 4.4 : 7.4; const a = (Math.PI * 2 * i) / 48;
    return `${(57 + r * Math.cos(a)).toFixed(2)},${(10 + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return (
    <>
      <rect width="72" height="48" fill="#20603d" />
      <rect width="72" height="36" fill="#fad201" />
      <rect width="72" height="24" fill="#00a1de" />
      <polygon points={rays} fill="#e5be01" />
      <circle cx="57" cy="10" r="3.6" fill="#00a1de" />
      <circle cx="57" cy="10" r="2.8" fill="#e5be01" />
    </>
  );
}

function France() {
  return (
    <>
      <rect width="72" height="48" fill="#ef4135" />
      <rect width="48" height="48" fill="#ffffff" />
      <rect width="24" height="48" fill="#0055a4" />
    </>
  );
}

function Tanzania() {
  return (
    <>
      <path fill="#1eb53a" d="M0 48V0h72z" />
      <path fill="#00a3dd" d="M72 0v48H0z" />
      <path fill="none" stroke="#fcd116" strokeWidth="19" d="M0 48L72 0" />
      <path fill="none" stroke="#000" strokeWidth="13" d="M0 48L72 0" />
    </>
  );
}

function UK({ id }) {
  return (
    <g transform="scale(1.2 1.6)">
      <clipPath id={`${id}t`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#c8102e" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
    </g>
  );
}

export default function Flag({ lang, size = 22, className = '' }) {
  const id = useId().replace(/:/g, '');
  const Body = { en: UK, rw: Rwanda, fr: France, sw: Tanzania }[lang] || UK;
  return (
    <span className={`flag ${className}`} style={{ width: size, height: Math.round(size * 0.7) }} aria-hidden="true">
      <svg viewBox="0 0 72 48" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <clipPath id={`${id}c`}><rect width="72" height="48" /></clipPath>
        <g clipPath={`url(#${id}c)`}><Body id={id} /></g>
      </svg>
    </span>
  );
}
