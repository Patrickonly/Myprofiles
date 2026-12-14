import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Phone, Mail, X } from 'lucide-react';
import { tapFeedback } from './Motion.jsx';

/**
 * Floating contact button (bottom corner of every page).
 * One choice: opens it directly. Several: opens a small menu.
 * Turned on/off and arranged in Admin → Appearance.
 */
export default function FloatingContact({ fab, links, t }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (!fab?.enabled) return null;
  const items = [
    fab.whatsapp && { key: 'wa', href: links.wa, label: 'WhatsApp', icon: MessageCircle, external: true },
    fab.call && { key: 'call', href: links.tel, label: t('call'), icon: Phone },
    fab.email && { key: 'mail', href: links.mail, label: t('footer.emailMe'), icon: Mail },
  ].filter(Boolean);
  if (!items.length) return null;

  const side = fab.side === 'left' ? 'left' : 'right';
  if (items.length === 1) {
    const it = items[0]; const I = it.icon;
    return (
      <div className={`fab-wrap ${side}`}>
        <a className={`fab-main ${it.key}`} href={it.href} target={it.external ? '_blank' : undefined} rel="noopener" aria-label={it.label} title={it.label} onClick={tapFeedback}>
          <I size={24} />
        </a>
      </div>
    );
  }

  return (
    <div className={`fab-wrap ${side} ${open ? 'open' : ''}`} ref={ref}>
      <ul className="fab-items" aria-hidden={!open}>
        {items.map((it, i) => {
          const I = it.icon;
          return (
            <li key={it.key} style={{ '--k': items.length - 1 - i }}>
              <a className={`fab-item ${it.key}`} href={it.href} target={it.external ? '_blank' : undefined} rel="noopener" tabIndex={open ? 0 : -1} onClick={() => { tapFeedback(); setOpen(false); }}>
                <span className="fab-label">{it.label}</span>
                <span className="fab-ic"><I size={20} /></span>
              </a>
            </li>
          );
        })}
      </ul>
      <button className="fab-main" onClick={() => { setOpen(!open); tapFeedback(); }} aria-expanded={open} aria-label={t('contactMenu')} title={t('contactMenu')}>
        <span className="fab-swap">{open ? <X size={24} key="x" /> : <MessageCircle size={24} key="m" />}</span>
      </button>
    </div>
  );
}
