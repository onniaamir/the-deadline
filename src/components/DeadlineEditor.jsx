import { useEffect, useMemo, useState } from 'react';
import { isoDate, parseDate } from '../constants.js';

export default function DeadlineEditor({ planStart, planEnd, onSave, onClose }) {
  const [date, setDate] = useState(planEnd || '');
  const [editing, setEditing] = useState(false);
  const minDate = planStart || isoDate(new Date());
  const isValid = date && parseDate(date) > parseDate(minDate);
  const currentEnd = parseDate(planEnd);
  const candidateEnd = date ? parseDate(date) : null;
  const direction = candidateEnd && isValid
    ? candidateEnd > currentEnd ? 'later' : candidateEnd < currentEnd ? 'sooner' : 'same'
    : null;
  const deadlineLabel = planEnd
    ? currentEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';
  const weekdayLabel = planEnd
    ? currentEnd.toLocaleDateString('en-US', { weekday: 'long' })
    : '';
  const monthLabel = planEnd
    ? currentEnd.toLocaleDateString('en-US', { month: 'long' })
    : '';
  const dayLabel = planEnd ? String(currentEnd.getDate()) : '';
  const yearLabel = planEnd ? String(currentEnd.getFullYear()) : '';

  const dayCount = useMemo(() => {
    if (!date || !isValid) return null;
    return Math.round((parseDate(date) - parseDate(minDate)) / 86400000);
  }, [date, isValid, minDate]);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const save = () => {
    if (!isValid) return;
    onSave(date);
  };

  const cancelEdit = () => {
    setDate(planEnd || '');
    setEditing(false);
  };

  return (
    <div className="form-backdrop" onClick={onClose}>
      <div className="form-sheet" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div style={{ padding: 24, borderBottom: '1px solid var(--rule-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Deadline</div>
              <h2 style={{
                fontFamily: 'var(--serif)',
                fontWeight: 400,
                fontSize: 30,
                lineHeight: 1.1,
                margin: 0,
              }}>
                Your deadline
              </h2>
            </div>
            <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
          </div>
        </div>

        <div style={{ padding: 24 }}>
          {!editing ? (
            <>
              <div style={{
                padding: '22px 24px',
                border: '1px solid var(--rule-2)',
                borderRadius: 4,
                background: 'var(--paper-2)',
                marginBottom: 20,
              }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>{weekdayLabel}</div>
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 12,
                  flexWrap: 'wrap',
                }}>
                  <span style={{
                    fontFamily: 'var(--serif)',
                    fontSize: 54,
                    lineHeight: 0.9,
                    color: 'var(--red-ink)',
                    fontStyle: 'italic',
                  }}>
                    {dayLabel}
                  </span>
                  <span style={{
                    fontFamily: 'var(--serif)',
                    fontSize: 30,
                    lineHeight: 1,
                    color: 'var(--ink)',
                  }}>
                    {monthLabel}
                  </span>
                  <span className="eyebrow" style={{ opacity: 0.55 }}>{yearLabel}</span>
                </div>
              </div>

              <p style={{
                fontFamily: 'var(--serif)',
                fontSize: 15,
                color: 'var(--muted)',
                lineHeight: 1.45,
                margin: '0 0 24px',
              }}>
                This is the date your timeline is working toward.
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="ghost-btn" onClick={onClose}>Close</button>
                <button className="primary-btn" onClick={() => setEditing(true)}>Change date</button>
              </div>
            </>
          ) : (
            <>
              <p style={{
                fontFamily: 'var(--serif)',
                fontSize: 16,
                color: 'var(--muted)',
                lineHeight: 1.5,
                margin: '0 0 18px',
              }}>
                Current target: <em style={{ color: 'var(--ink)', fontStyle: 'italic' }}>{deadlineLabel}</em>.
              </p>

              <label>
                <div className="eyebrow" style={{ marginBottom: 8 }}>New deadline</div>
                <input
                  className="field-input"
                  type="date"
                  value={date}
                  min={minDate}
                  onChange={(e) => setDate(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); save(); }
                  }}
                  autoFocus
                  style={{ fontFamily: 'var(--mono)', fontSize: 14 }}
                />
              </label>

              <p style={{
                fontFamily: 'var(--serif)',
                fontSize: 15,
                color: isValid ? 'var(--muted)' : 'var(--red-ink)',
                margin: '12px 0 24px',
                lineHeight: 1.45,
              }}>
                {!isValid && 'Choose a date after the plan start.'}
                {isValid && direction === 'later' && `I need more time. That gives you ${dayCount} day${dayCount === 1 ? '' : 's'} from the start.`}
                {isValid && direction === 'sooner' && `I'm killing it. Bring it closer: ${dayCount} day${dayCount === 1 ? '' : 's'} from the start.`}
                {isValid && direction === 'same' && `Same deadline, same dramatic music: ${dayCount} day${dayCount === 1 ? '' : 's'} from the start.`}
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="ghost-btn" onClick={cancelEdit}>Cancel</button>
                <button
                  className="primary-btn"
                  onClick={save}
                  disabled={!isValid}
                  style={{ opacity: isValid ? 1 : 0.4 }}
                >
                  {direction === 'sooner' ? "Let's make it sooner" : direction === 'later' ? 'I need more time' : 'Keep this deadline'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
