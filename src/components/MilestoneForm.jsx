import { useState, useEffect, useRef } from 'react';
import { isoDate, newId } from '../constants.js';

export default function MilestoneForm({ plan, tracks, initialMilestone, initialTrack, initialDate, onSave, onCancel }) {
  const isEdit = !!initialMilestone;

  const [form, setForm] = useState(() => {
    if (initialMilestone) {
      return {
        track:       initialMilestone.track,
        title:       initialMilestone.title,
        date:        initialMilestone.date,
        description: initialMilestone.description || '',
        subtasks:    initialMilestone.subtasks.map(s => ({ ...s })),
      };
    }
    return {
      track:       initialTrack || tracks[0]?.id || '',
      title:       '',
      date:        initialDate || isoDate(new Date()),
      description: '',
      subtasks:    [],
    };
  });

  const titleRef = useRef(null);
  useEffect(() => { titleRef.current?.focus(); }, []);
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onCancel]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addSubtask = () => setForm(f => ({
    ...f, subtasks: [...f.subtasks, { id: newId(), title: '', done: false }],
  }));
  const updateSubtask = (idx, title) => setForm(f => ({
    ...f, subtasks: f.subtasks.map((s, i) => i === idx ? { ...s, title } : s),
  }));
  const removeSubtask = (idx) => setForm(f => ({
    ...f, subtasks: f.subtasks.filter((_, i) => i !== idx),
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  };

  const selectedTrack = tracks.find(t => t.id === form.track) || tracks[0];

  return (
    <div className="form-backdrop" onClick={onCancel}>
      <div className="form-sheet" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--rule-2)' }}>
          <div className="eyebrow">{isEdit ? 'Edit milestone' : 'New milestone'}</div>
          <button className="icon-btn" onClick={onCancel} aria-label="Cancel">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Track picker */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Track</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {tracks.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => set('track', t.id)}
                    style={{
                      fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.10em',
                      textTransform: 'uppercase', padding: '7px 14px',
                      borderRadius: 999, cursor: 'pointer',
                      background: form.track === t.id ? t.ink : 'transparent',
                      color: form.track === t.id ? '#fffaf0' : t.ink,
                      border: `1.5px solid ${t.ink}`,
                      transition: 'background .12s, color .12s',
                    }}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="eyebrow" style={{ display: 'block', marginBottom: 8 }}>
                Title <span style={{ color: 'var(--red-ink)' }}>*</span>
              </label>
              <input
                ref={titleRef}
                className="field-input"
                type="text"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                placeholder="What needs to happen?"
                required
              />
            </div>

            {/* Date */}
            <div>
              <label className="eyebrow" style={{ display: 'block', marginBottom: 8 }}>
                Target date <span style={{ color: 'var(--red-ink)' }}>*</span>
              </label>
              <input
                className="field-input"
                type="date"
                value={form.date}
                min={isoDate(plan.start)}
                max={isoDate(plan.end)}
                onChange={(e) => set('date', e.target.value)}
                required
                style={{ fontFamily: 'var(--mono)', fontSize: 13 }}
              />
            </div>

            {/* Description */}
            <div>
              <label className="eyebrow" style={{ display: 'block', marginBottom: 8 }}>Description</label>
              <textarea
                className="field-textarea"
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="What does success look like? Why does this matter?"
                rows={3}
              />
            </div>

            {/* Subtasks */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Steps</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {form.subtasks.map((s, idx) => (
                  <div key={s.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {isEdit && (
                      <div style={{
                        width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
                        background: s.done ? selectedTrack?.ink : 'transparent',
                        border: `1.5px solid ${s.done ? selectedTrack?.ink : 'var(--rule)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {s.done && (
                          <svg width="8" height="8" viewBox="0 0 16 16">
                            <path d="M3 8 L6.5 12 L13 5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                    )}
                    <input
                      className="field-input"
                      type="text"
                      value={s.title}
                      onChange={(e) => updateSubtask(idx, e.target.value)}
                      placeholder={`Step ${idx + 1}`}
                      style={{ flex: 1, fontSize: 14 }}
                    />
                    <button type="button" onClick={() => removeSubtask(idx)} className="icon-btn" aria-label="Remove step">×</button>
                  </div>
                ))}
                <button type="button" onClick={addSubtask} className="ghost-btn" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                  + Add step
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            padding: '18px 28px', borderTop: '1px solid var(--rule-2)',
            display: 'flex', justifyContent: 'flex-end', gap: 10, background: 'var(--paper-2)',
          }}>
            <button type="button" onClick={onCancel} className="ghost-btn">Cancel</button>
            <button
              type="submit"
              disabled={!form.title.trim()}
              style={{
                fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '0.10em',
                textTransform: 'uppercase', padding: '9px 20px',
                background: form.title.trim() ? selectedTrack?.ink || 'var(--ink)' : 'var(--rule)',
                color: '#fffaf0', border: 'none', borderRadius: 3,
                cursor: form.title.trim() ? 'pointer' : 'not-allowed',
                transition: 'background .15s',
              }}
            >
              {isEdit ? 'Save changes' : 'Add milestone'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
