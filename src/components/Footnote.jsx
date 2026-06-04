import { milestoneStatus } from '../constants.js';

export default function Footnote({ milestones, asof }) {
  const overdue = milestones.filter(m => milestoneStatus(m, asof) === 'overdue');
  if (overdue.length === 0) return null;
  return (
    <footer style={{ padding: '24px 64px 48px', position: 'relative', zIndex: 2 }}>
      <div style={{
        borderTop: '1px solid var(--rule)', paddingTop: 16,
        fontSize: 12, color: 'var(--red-ink)', maxWidth: 720,
      }}>
        <div className="eyebrow" style={{ color: 'var(--red-ink)', marginBottom: 4 }}>{overdue.length} overdue</div>
        <div>{overdue.map(m => m.title).join(' · ')}</div>
      </div>
    </footer>
  );
}
