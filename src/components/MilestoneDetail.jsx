import { useEffect } from 'react';
import { milestoneStatus, fmtLong, fmtShort, parseDate } from '../constants.js';

export default function MilestoneDetail({ tracks, milestone, asof, onClose, onToggleSubtask, onToggleDone, onUpdateNotes, onEdit, onDelete }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  if (!milestone) return null;

  const t = tracks.find(tr => tr.id === milestone.track) || tracks[0];
  const status = milestoneStatus(milestone, asof);
  const daysLeft = Math.round((parseDate(milestone.date) - asof) / 86400000);
  const subDone = milestone.subtasks.filter(s => s.done).length;
  const subTotal = milestone.subtasks.length;
  const pct = subTotal ? subDone / subTotal : 0;

  const badge = {
    done:     { label: 'Complete',  bg: t.ink,               fg: '#fffaf0' },
    overdue:  { label: 'Overdue',   bg: 'var(--red-ink)',    fg: '#fffaf0' },
    thisweek: { label: 'This week', bg: 'var(--paper-2)',    fg: 'var(--red-ink)', border: 'var(--red-ink)' },
    soon:     { label: 'Soon',      bg: t.tint,              fg: t.ink },
    upcoming: { label: 'Upcoming',  bg: t.tint,              fg: t.ink },
  }[status];

  const handleDelete = () => {
    if (window.confirm(`Delete "${milestone.title}"? This can't be undone.`)) {
      onDelete(milestone.id);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="modal-sheet" onClick={(e) => e.stopPropagation()}>

        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 28px', borderBottom: '1px solid var(--rule-2)', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.ink, flexShrink: 0 }} />
            <div className="eyebrow" style={{ color: t.ink }}>{t.name}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="ghost-btn" onClick={() => onEdit(milestone.id)}>✏ Edit</button>
            <button className="danger-btn" onClick={handleDelete}>Delete</button>
            <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>

        {/* Title */}
        <div style={{ padding: '26px 28px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <h2 style={{
              fontFamily: 'var(--serif)', fontSize: 34, lineHeight: 1.1,
              fontWeight: 500, letterSpacing: '-0.02em', margin: 0, color: 'var(--ink)',
            }}>
              {milestone.title}
            </h2>
            <div style={{
              flexShrink: 0, padding: '4px 10px', borderRadius: 2,
              fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase',
              fontFamily: 'var(--mono)', whiteSpace: 'nowrap',
              background: badge.bg, color: badge.fg,
              border: badge.border ? `1px solid ${badge.border}` : 'none',
            }}>
              {badge.label}
            </div>
          </div>
          <div className="eyebrow" style={{ marginTop: 10 }}>
            {fmtLong(milestone.date)}
            {' · '}
            {milestone.done
              ? `Completed ${fmtShort(milestone.doneAt)}`
              : daysLeft >= 0
                ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} away`
                : `${-daysLeft} day${-daysLeft === 1 ? '' : 's'} overdue`}
          </div>
        </div>

        {/* Description */}
        {milestone.description && (
          <div style={{ padding: '0 28px 20px' }}>
            <p style={{ fontFamily: 'var(--serif)', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-2)', margin: 0, fontStyle: 'italic' }}>
              {milestone.description}
            </p>
          </div>
        )}

        {/* Progress */}
        {subTotal > 0 && (
          <div style={{ padding: '0 28px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div className="eyebrow">Progress · {subDone} of {subTotal} steps</div>
              <div className="eyebrow" style={{ color: t.ink }}>{Math.round(pct * 100)}%</div>
            </div>
            <div style={{ width: '100%', height: 6, background: 'var(--rule-2)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${pct * 100}%`, height: '100%', background: status === 'overdue' ? 'var(--red-ink)' : t.ink, transition: 'width .25s' }} />
            </div>
          </div>
        )}

        {/* Subtasks */}
        {subTotal > 0 && (
          <div style={{ padding: '6px 28px 6px' }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Steps</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {milestone.subtasks.map(s => (
                <li key={s.id}>
                  <label className="subtask-row" style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '9px 12px', borderRadius: 4, cursor: 'pointer',
                    background: s.done ? 'var(--paper-2)' : 'transparent',
                  }}>
                    <input
                      type="checkbox" checked={s.done}
                      onChange={() => onToggleSubtask(milestone.id, s.id)}
                      style={{ marginTop: 3, accentColor: t.ink, width: 15, height: 15, flexShrink: 0 }}
                    />
                    <span style={{
                      flex: 1, fontSize: 15, lineHeight: 1.4, color: 'var(--ink)',
                      textDecoration: s.done ? 'line-through' : 'none',
                      textDecorationColor: 'rgba(60,50,40,0.4)',
                      opacity: s.done ? 0.55 : 1,
                    }}>
                      {s.title}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Notes */}
        <div style={{ padding: '14px 28px 8px' }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Notes & journal</div>
          <textarea
            className="field-textarea"
            value={milestone.notes}
            onChange={(e) => onUpdateNotes(milestone.id, e.target.value)}
            placeholder="What did you learn? What's blocked? What did you decide?"
            style={{ minHeight: 90 }}
            onFocus={(e) => { e.target.style.borderColor = t.ink; }}
            onBlur={(e)  => { e.target.style.borderColor = 'var(--rule)'; }}
          />
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 'auto', padding: '18px 28px',
          borderTop: '1px solid var(--rule-2)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
          background: 'var(--paper-2)',
        }}>
          <div className="eyebrow" style={{ color: milestone.done ? t.ink : 'var(--muted)' }}>
            {milestone.done
              ? '✓ Marked complete'
              : pct === 1
                ? 'All steps done — close it out'
                : subTotal > 0
                  ? `${subTotal - subDone} step${subTotal - subDone === 1 ? '' : 's'} remaining`
                  : 'No steps yet'}
          </div>
          <button
            onClick={() => onToggleDone(milestone.id)}
            style={{
              padding: '9px 16px', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
              fontFamily: 'var(--mono)', fontWeight: 600,
              background: milestone.done ? 'transparent' : t.ink,
              color: milestone.done ? t.ink : '#fffaf0',
              border: `1.5px solid ${t.ink}`, borderRadius: 2, cursor: 'pointer',
            }}
          >
            {milestone.done ? '↺ Reopen' : '✓ Mark complete'}
          </button>
        </div>
      </aside>
    </div>
  );
}
