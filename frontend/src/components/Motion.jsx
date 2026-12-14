import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowUp, Check } from 'lucide-react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Number that counts up the first time it scrolls into view. "30+" keeps its "+". */
export function CountUp({ value, duration = 1100 }) {
  const ref = useRef(null);
  const m = String(value).match(/^(\d+)(.*)$/);
  const target = m ? Number(m[1]) : 0;
  const suffix = m ? m[2] : '';
  const [n, setN] = useState(target);
  useEffect(() => {
    if (!m || reduced()) return;
    const el = ref.current;
    let raf;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / duration);
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  return <b ref={ref}>{m ? n : value}{suffix}</b>;
}

/** Gentle 3D tilt that follows the mouse (computers only). Spread the result on the card. */
export function useTilt(max = 4) {
  const onPointerMove = useCallback((e) => {
    if (!finePointer() || reduced()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
  }, [max]);
  const onPointerLeave = useCallback((e) => { e.currentTarget.style.transform = ''; }, []);
  return { onPointerMove, onPointerLeave };
}

/** Thin bar at the very top that shows how far down the page you are. */
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  return <div className="progress" aria-hidden="true"><span ref={ref} /></div>;
}

export function BackToTop({ label = "Back to top" }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(scrollY > 700);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <button className={`to-top ${show ? 'show' : ''}`} onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label={label} title={label} tabIndex={show ? 0 : -1}>
      <ArrowUp size={20} />
    </button>
  );
}

/** Small message at the bottom, e.g. "Email copied". */
export function useToast() {
  const [msg, setMsg] = useState('');
  const timer = useRef();
  const show = useCallback((text) => {
    setMsg(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2200);
  }, []);
  const node = <div className={`toast ${msg ? 'show' : ''}`} role="status" aria-live="polite">{msg && <><span className="toast-ic"><Check size={15} /></span>{msg}</>}</div>;
  return [show, node];
}

/** Image that fades in once it has loaded. */
export function Img({ className = '', ...props }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  useEffect(() => { if (ref.current?.complete) setLoaded(true); }, [props.src]);
  return <img ref={ref} {...props} className={`fade-img ${loaded ? 'loaded' : ''} ${className}`} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} />;
}

export const tapFeedback = () => { try { navigator.vibrate?.(8); } catch { /* ignore */ } };
