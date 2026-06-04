import { fmtLong } from '../constants.js';

export default function Header({ plan, asof, onOpenTracks, onAddMilestone, onEditDeadline }) {
  const daysLeft = Math.max(0, Math.round((plan.end - asof) / 86400000));

  return (
    <header style={{ position: 'relative', padding: '40px 64px 20px', zIndex: 2 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 32, flexWrap: 'wrap' }}>
        {/* Left */}
        <div>
          <h1 style={{
            fontFamily: 'var(--serif)', fontWeight: 400,
            fontSize: 52, lineHeight: 1.0, letterSpacing: '-0.02em', margin: 0,
            maxWidth: 720,
          }}>
            Today is{' '}
            <em style={{ fontStyle: 'italic', color: 'var(--red-ink)' }}>{fmtLong(asof)}</em>.
            <br />
            <span style={{ fontSize: 28, color: 'var(--muted)' }}>
              {daysLeft === 0 ? (
                <em style={{ fontStyle: 'italic', color: 'var(--red-ink)' }}>
                  <button
                    className="deadline-word-btn deadline-word-btn--today"
                    onClick={onEditDeadline}
                    aria-label="Edit deadline"
                    title="Edit deadline"
                  >
                    The deadline
                  </button>
                  {' '}is today.
                </em>
              ) : (
                <>
                  <em style={{ fontStyle: 'italic', color: 'var(--red-ink)' }}>
                    {daysLeft} day{daysLeft === 1 ? '' : 's'}
                  </em>
                  {' '}until{' '}
                  <button
                    className="deadline-word-btn"
                    onClick={onEditDeadline}
                    aria-label="Edit deadline"
                    title="Edit deadline"
                  >
                    the deadline
                  </button>.
                </>
              )}
            </span>
          </h1>
        </div>

        {/* Right: actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="ghost-btn" onClick={onOpenTracks}>⚙ Tracks</button>
          <button className="primary-btn" onClick={onAddMilestone}>+ New milestone</button>
        </div>
      </div>
    </header>
  );
}
