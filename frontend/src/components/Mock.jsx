// Small drawn previews of each system, used until a real screenshot is uploaded.
// The figures inside are only illustrations of the interface, not real data.
import { useLang } from '../i18n/index.jsx';

const EN = { dashboard: 'Dashboard', sales: 'Sales', clients: 'Clients', stock: 'Stock', invoice: 'Invoice 0142', paid: 'Paid', total: 'Total', send: 'Send', print: 'Print', students: 'Students', report: 'Report', present: 'Present', absent: 'Absent', meetings: 'Meetings', week: 'This week', lunch: 'Lunch', drinks: 'Drinks', snacks: 'Snacks' };
function useM() { const l = useLang(); return (k) => (l ? l.t(`mock.${k}`) : EN[k]); }

export function mockKind(p = {}) {
  const t = `${p.title} ${p.url}`.toLowerCase();
  if (t.includes('bill')) return 'billing';
  if (t.includes('calendar') || t.includes('meeting')) return 'calendar';
  if (t.includes('student')) return 'students';
  if (t.includes('menu')) return 'menu';
  if (t.includes('two') || t.includes('version2')) return 'dashboard-dark';
  return 'dashboard';
}

const Bars = ({ n = 7 }) => (
  <div className="mk-bars">{Array.from({ length: n }, (_, i) => <i key={i} style={{ height: `${28 + ((i * 41) % 64)}%` }} />)}</div>
);

function Body({ kind }) {
  const m = useM();
  switch (kind) {
    case 'billing':
      return (
        <div className="mk-pad">
          <div className="mk-row between"><b className="mk-h">{m('invoice')}</b><span className="mk-pill ok">{m('paid')}</span></div>
          <div className="mk-lines">
            {[68, 52, 60].map((w, i) => (
              <div key={i} className="mk-row between"><span className="mk-l" style={{ width: `${w}%` }} /><span className="mk-l s" /></div>
            ))}
          </div>
          <div className="mk-row between mk-total"><span>{m('total')}</span><b>RWF 245,000</b></div>
          <div className="mk-row gap"><span className="mk-btn">{m('send')}</span><span className="mk-btn ghost">{m('print')}</span></div>
        </div>
      );
    case 'students':
      return (
        <div className="mk-pad">
          <div className="mk-row between"><b className="mk-h">{m('students')}</b><span className="mk-pill">{m('report')}</span></div>
          <div className="mk-table">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="mk-tr"><i className="mk-av" /><span className="mk-l" style={{ width: `${50 + i * 9}%` }} /><span className={`mk-pill ${i === 2 ? 'warn' : 'ok'}`}>{i === 2 ? m('absent') : m('present')}</span></div>
            ))}
          </div>
        </div>
      );
    case 'calendar':
      return (
        <div className="mk-pad">
          <div className="mk-row between"><b className="mk-h">{m('meetings')}</b><span className="mk-pill">{m('week')}</span></div>
          <div className="mk-cal">
            {Array.from({ length: 21 }, (_, i) => (
              <span key={i} className={[3, 9, 10, 16].includes(i) ? 'ev' : i === 12 ? 'today' : ''} />
            ))}
          </div>
        </div>
      );
    case 'menu':
      return (
        <div className="mk-pad">
          <div className="mk-row gap"><span className="mk-pill on">{m('lunch')}</span><span className="mk-pill">{m('drinks')}</span><span className="mk-pill">{m('snacks')}</span></div>
          <div className="mk-menu">
            {[0, 1, 2].map((i) => (
              <div key={i} className="mk-dish"><i className="mk-food" /><div><span className="mk-l" style={{ width: `${70 - i * 12}%` }} /><span className="mk-l s" /></div><span className="mk-add">+</span></div>
            ))}
          </div>
        </div>
      );
    default:
      return (
        <div className="mk-app">
          <div className="mk-side"><i className="logo" /><i className="on" /><i /><i /><i /></div>
          <div className="mk-pad">
            <div className="mk-row between">
              <b className="mk-h">{m('dashboard')}</b>
              <div className="mk-row gap"><span className="mk-search" /><i className="mk-av" /></div>
            </div>
            <div className="mk-stats">
              {['sales', 'clients', 'stock'].map((k, i) => (
                <div key={k}><small>{m(k)}</small><b /><em className={i === 2 ? 'down' : ''}>{i === 2 ? '−' : '+'}</em></div>
              ))}
            </div>
            <div className="mk-chart">
              <div className="mk-row between"><span className="mk-l" style={{ width: '32%' }} /><span className="mk-legend"><i /><i /></span></div>
              <Bars n={9} />
            </div>
          </div>
        </div>
      );
  }
}

export default function Mock({ project, compact }) {
  const kind = mockKind(project);
  return (
    <div className={`mock-ui ${kind === 'dashboard-dark' ? 'mk-dark' : ''} ${compact ? 'compact' : ''}`} aria-hidden="true">
      <Body kind={kind === 'dashboard-dark' ? 'dashboard' : kind} />
    </div>
  );
}
