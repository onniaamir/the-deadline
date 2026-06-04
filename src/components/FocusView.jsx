import { useState, useRef } from 'react';
import { newId } from '../constants.js';

export default function FocusView({ plan, track, onUpdateGoals, onToggleGoal }) {
  const goals = track.goals || [];

  return (
    <div style={{ padding: '4px 64px 48px', position: 'relative', zIndex: 2 }}>
      <GoalsSection
        track={track}
        goals={goals}
        planEnd={plan.end}
        onUpdateGoals={onUpdateGoals}
        onToggleGoal={onToggleGoal}
      />
    </div>
  );
}

function GoalsSection({ track, goals, planEnd, onUpdateGoals, onToggleGoal }) {
  const [newTitle, setNewTitle] = useState('');
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef(null);

  const deadlineLabel = new Date(planEnd).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const doneCount = goals.filter(g => g.done).length;

  const addGoal = () => {
    const title = newTitle.trim();
    if (!title) return;
    onUpdateGoals(track.id, [...goals, { id: newId(), title, done: false }]);
    setNewTitle('');
    inputRef.current?.focus();
  };

  const removeGoal = (goalId) => {
    onUpdateGoals(track.id, goals.filter(g => g.id !== goalId));
  };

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
    <div style={{ marginBottom: 36 }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 14 }}>
        <div className="eyebrow" style={{ color: track.ink }}>Goals by {deadlineLabel}</div>
        {goals.length > 0 && (
          <div className="eyebrow" style={{ opacity: 0.45 }}>{doneCount} of {goals.length} done</div>
        )}
      </div>

      {/* Empty state prompt */}
      {goals.length === 0 && (
        <p style={{
          fontFamily: 'var(--serif)', fontSize: 16, color: 'var(--muted)',
          margin: '0 0 14px', lineHeight: 1.55, maxWidth: 460,
        }}>
          What do you want to achieve by your deadline? Define your goals before adding milestones.
        </p>
      )}

      {/* Goal rows */}
      {goals.map(g => {
        const isEditing = editingGoalId === g.id;

        return (
          <div key={g.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 0',
            borderBottom: '1px solid var(--rule-2)',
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
                  if (e.key === 'Escape') { e.preventDefault(); cancelEditing(); }
                }}
                autoFocus
                style={{ flex: 1, fontSize: 14 }}
              />
            ) : (
              <span style={{
                fontFamily: 'var(--serif)', fontSize: 16, flex: 1, lineHeight: 1.3,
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

      {/* Add goal row */}
      <div style={{ display: 'flex', gap: 8, marginTop: goals.length > 0 ? 10 : 0 }}>
        <input
          ref={inputRef}
          className="field-input"
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGoal(); } }}
          placeholder="Add a goal for this track…"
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
  );
}
