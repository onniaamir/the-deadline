import { useState, useEffect, useRef } from 'react';
import { newId } from '../constants.js';

export default function TrackGoals({ track, plan, onClose, onUpdateGoals, onToggleGoal }) {
  const goals = track.goals || [];
  const [newTitle, setNewTitle] = useState('');
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const deadline = new Date(plan.end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const doneCount = goals.filter(g => g.done).length;

  const addGoal = () => {
    const title = newTitle.trim();
    if (!title) return;
    onUpdateGoals(track.id, [...goals, { id: newId(), title, done: false }]);
    setNewTitle('');
    inputRef.current?.focus();
  };

  const removeGoal = (goalId) =>
    onUpdateGoals(track.id, goals.filter(g => g.id !== goalId));

  const startEditing = (goal) => {
    setEditingGoalId(goal.id);
    setEditingTitle(goal.title);
  };

  const cancelEditing = () => {
    setEditingGoalId(null);
    setEditingTitle('');
  };

  const saveEditing = () => {
    const title = editingTitle.trim();
    if (!title || !editingGoalId) return;
    onUpdateGoals(track.id, goals.map(g => (
      g.id === editingGoalId ? { ...g, title } : g
    )));
    cancelEditing();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--rule-2)', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Track goals</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: track.ink, flexShrink: 0 }} />
                <div style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500, color: track.ink }}>
                  {track.name}
                </div>
              </div>
              <div className="eyebrow" style={{ opacity: 0.5 }}>By {deadline}</div>
            </div>
            <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>

          {goals.length === 0 && (
            <p style={{
              fontFamily: 'var(--serif)', fontSize: 16, color: 'var(--muted)',
              margin: '0 0 20px', lineHeight: 1.55,
            }}>
              Define what you want to achieve by your deadline. Goals give your milestones direction.
            </p>
          )}

          {goals.length > 0 && (
            <div className="eyebrow" style={{ marginBottom: 14, opacity: 0.45 }}>
              {doneCount} of {goals.length} done
            </div>
          )}

          {goals.map(g => {
            const isEditing = editingGoalId === g.id;

            return (
              <div key={g.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', borderBottom: '1px solid var(--rule-2)',
              }}>
                <button
                  onClick={() => onToggleGoal(track.id, g.id)}
                  aria-label={g.done ? 'Mark incomplete' : 'Mark done'}
                  disabled={isEditing}
                  style={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    background: g.done ? track.ink : 'transparent',
                    border: `1.5px solid ${g.done ? track.ink : 'var(--rule)'}`,
                    cursor: isEditing ? 'default' : 'pointer', padding: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background .12s, border-color .12s',
                    opacity: isEditing ? 0.45 : 1,
                  }}
                >
                  {g.done && (
                    <svg width="10" height="10" viewBox="0 0 16 16">
                      <path d="M3 8 L6.5 12 L13 5" fill="none" stroke="#fffaf0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>

                {isEditing ? (
                  <input
                    className="field-input"
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { e.preventDefault(); saveEditing(); }
                      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelEditing(); }
                    }}
                    autoFocus
                    style={{ flex: 1, fontSize: 14 }}
                  />
                ) : (
                  <span style={{
                    fontFamily: 'var(--serif)', fontSize: 16, flex: 1, lineHeight: 1.35,
                    color: g.done ? 'var(--muted)' : 'var(--ink)',
                    textDecoration: g.done ? 'line-through' : 'none',
                  }}>
                    {g.title}
                  </span>
                )}

                {isEditing ? (
                  <>
                    <button
                      onClick={saveEditing}
                      className="icon-btn"
                      aria-label="Save goal"
                      disabled={!editingTitle.trim()}
                      style={{ opacity: editingTitle.trim() ? 0.7 : 0.3, fontSize: 15 }}
                    >✓</button>
                    <button
                      onClick={cancelEditing}
                      className="icon-btn"
                      aria-label="Cancel editing"
                      style={{ opacity: 0.45, fontSize: 15 }}
                    >×</button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEditing(g)}
                      className="icon-btn"
                      aria-label="Edit goal"
                      style={{ opacity: 0.35, fontSize: 15 }}
                    >✎</button>
                    <button
                      onClick={() => removeGoal(g.id)}
                      className="icon-btn"
                      aria-label="Remove goal"
                      style={{ opacity: 0.35, fontSize: 18 }}
                    >×</button>
                  </>
                )}
              </div>
            );
          })}

          {/* Add goal */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <input
              ref={inputRef}
              className="field-input"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGoal(); } }}
              placeholder="Add a goal…"
              style={{ flex: 1, fontSize: 14 }}
            />
            <button
              className="ghost-btn"
              onClick={addGoal}
              disabled={!newTitle.trim()}
              style={{ opacity: newTitle.trim() ? 1 : 0.4 }}
            >+ Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
