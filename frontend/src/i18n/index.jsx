import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UI } from './ui.js';

export const LANGS = ['en', 'rw', 'fr', 'sw'];
const KEY = 'py_lang';

function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem(KEY); if (LANGS.includes(s)) return s; } catch { /* ignore */ }
  const def = window.__APPEARANCE__?.default_lang;
  if (LANGS.includes(def)) return def;
  const nav = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2).toLowerCase());
  return nav.find((l) => LANGS.includes(l)) || 'en';
}

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const fill = (s, vars) => (typeof s === 'string' && vars ? s.replace(/{(\w+)}/g, (_, k) => (vars[k] ?? '')) : s);

const LangCtx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(detect);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  const setLang = useCallback((l) => {
    if (!LANGS.includes(l)) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Soft cross-fade when the language changes (browsers that support it)
    if (document.startViewTransition && !reduce) {
      const root = document.documentElement;
      root.classList.add('vt-fade');
      const vt = document.startViewTransition(() => setLangState(l));
      vt.finished.finally(() => root.classList.remove('vt-fade'));
    } else setLangState(l);
  }, []);

  const value = useMemo(() => {
    /** Interface words: t('nav.home'), t('taking', { place }) */
    const t = (path, vars) => fill(get(UI[lang], path) ?? get(UI.en, path) ?? path, vars);
    /** Content from the database: tr(service, 'title') uses the translation if there is one */
    const tr = (item, field) => {
      const v = item?.i18n?.[lang]?.[field];
      return (Array.isArray(v) ? v.length : v) ? v : item?.[field];
    };
    /** Profile settings: tp(profile, 'tagline') */
    const tp = (profile, field) => {
      const v = profile?.translations?.[lang]?.[field];
      return (Array.isArray(v) ? v.filter(Boolean).length : v) ? v : profile?.[field];
    };
    return { lang, setLang, t, tr, tp };
  }, [lang, setLang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
