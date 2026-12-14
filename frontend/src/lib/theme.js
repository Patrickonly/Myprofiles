import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

// Light / dark mode. Follows the phone or computer setting until the visitor
// picks one with the switch; their choice is then remembered.
const KEY = 'py_theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#061420' : '#ffffff';
}

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (media().matches ? 'dark' : 'light'));

  useEffect(() => { apply(theme); }, [theme]);

  useEffect(() => {
    const m = media();
    const onChange = (e) => { const d = window.__APPEARANCE__?.default_theme; if (!saved() && (!d || d === 'system')) setTheme(e.matches ? 'dark' : 'light'); };
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);

  // The new colours spread out in a circle from the button that was pressed
  const toggle = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
    const swap = () => { apply(next); flushSync(() => setTheme(next)); };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduce) {
      document.documentElement.classList.add('theme-anim');
      swap();
      setTimeout(() => document.documentElement.classList.remove('theme-anim'), 400);
      return;
    }
    const r = e?.currentTarget?.getBoundingClientRect?.();
    const x = r ? r.left + r.width / 2 : innerWidth - 40;
    const y = r ? r.top + r.height / 2 : 40;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(swap);
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  };
  return [theme, toggle];
}
