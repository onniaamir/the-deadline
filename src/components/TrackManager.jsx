import { useState, useEffect, useRef } from 'react';
import { PRESET_COLORS, newId } from '../constants.js';

export default function TrackManager({ tracks, milestones, onClose, onAdd, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null); // track id being edited, or 'new'
  const [form, setForm] = useState(null);            // { name, short, ink, tint }

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') { if (editingId) cancelEdit(); else onClose(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [editingId, onClose]);

  function startEdit(track) {
    setEditingId(track.id);
    setForm({ name: track.name, short: track.short, ink: track.ink, tint: track.tint });
  }

  function startAdd() {
    setEditingId('new');
    const first = PRESET_COLORS.find(c => !tracks.some(t => t.ink === c.ink)) || PRESET_COLORS[0];
    setForm({ name: '', short: '', ink: first.ink, tint: first.tint });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(null);
  }

  function commitEdit() {
    if (!form.name.trim()) return;
    const short = form.short.trim() || form.name.trim().slice(0, 8);
    if (editingId === 'new') {
      onAdd({ ...form, short });
    } else {
      onUpdate(editingId, { ...form, short });
    }
    cancelEdit();
  }

  function handleDelete(track) {
    const count = milestones.filter(m => m.track === track.id).length;
    const msg = count > 0
      ? `Delete "${track.name}"? This will also delete its ${count} milestone${count === 1 ? '' : 's'}. This can't be undone.`
      : `Delete "${track.name}"?`;
    if (window.confirm(msg)) onDelete(track.id);
  }

  const setColor = (ink, tint) => setForm(f => ({ ...f, ink, tint }));

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(20,16,10,0.40)',
        zIndex: 70, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '60px 24px', animation: 'fadeIn .18s ease-out', overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 'min(540px, 100%)', background: 'var(--paper)',
          borderRadius: 4, boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          animation: 'scaleIn .2s cubic-bezier(.2,.7,.2,1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid var(--rule-2)' }}>
          <div>
            <div className="eyebrow">Manage tracks</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 500, marginTop: 4 }}>Your tracks</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Track list */}
        <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: 0 }}>
          {tracks.map(track => {
            const count = milestones.filter(m => m.track === track.id).length;
            const doneCount = milestones.filter(m => m.track === track.id && m.done).length;
            const isEditing = editingId === track.id;

            return (
              <div key={track.id}>
                {/* View row */}
                {!isEditing && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 0', borderBottom: '1px solid var(--rule-2)',
                  }}>
                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: track.ink, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 17, fontWeight: 500, color: track.ink }}>{track.name}</div>
                      <div className="eyebrow" style={{ marginTop: 2 }}>{count} milestone{count !== 1 ? 's' : ''} · {doneCount} done</div>
                    </div>
                    <button className="ghost-btn" onClick={() => startEdit(track)} style={{ fontSize: 11 }}>✏ Edit</button>
                    <button
                      className="danger-btn"
                      onClick={() => handleDelete(track)}
                      disabled={tracks.length <= 1}
                      style={{ opacity: tracks.length <= 1 ? 0.4 : 1, cursor: tracks.length <= 1 ? 'not-allowed' : 'pointer' }}
                    >Delete</button>
                  </div>
                )}

                {/* Edit form inline */}
                {isEditing && (
                  <TrackEditForm
                    form={form} setForm={setForm} setColor={setColor}
                    onSave={commitEdit} onCancel={cancelEdit}
                    label="Save changes"
                    tracks={tracks} currentId={track.id}
                  />
                )}
              </div>
            );
          })}

          {/* New track form */}
          {editingId === 'new' && (
            <TrackEditForm
              form={form} setForm={setForm} setColor={setColor}
              onSave={commitEdit} onCancel={cancelEdit}
              label="Add track"
              tracks={tracks} currentId={null}
            />
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 28px', borderTop: '1px solid var(--rule-2)', background: 'var(--paper-2)' }}>
          {editingId ? (
            <div className="eyebrow" style={{ opacity: 0.6 }}>Press Esc to cancel editing</div>
          ) : (
            <button className="primary-btn" onClick={startAdd}>+ Add new track</button>
          )}
        </div>
      </div>
    </div>
  );
}

function TrackEditForm({ form, setForm, setColor, onSave, onCancel, label, tracks, currentId }) {
  const nameRef = useRef(null);
  useEffect(() => { nameRef.current?.focus(); }, []);

  return (
    <div style={{ padding: '16px 0 20px', borderBottom: '1px solid var(--rule-2)' }}>
      {/* Color preview strip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ width: 20, height: 20, borderRadius: '50%', background: form.ink, flexShrink: 0, border: '2px solid rgba(0,0,0,0.1)' }} />
        <div style={{ fontFamily: 'var(--serif)', fontSize: 16, color: form.ink, fontWeight: 500 }}>
          {form.name || 'New track'}
        </div>
      </div>

      {/* Name */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: '2 1 180px' }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Track name</div>
          <input
            ref={nameRef}
            className="field-input"
            type="text"
            value={form.name}
            onChange={(e) => setForm(f => ({
              ...f,
              name: e.target.value,
              short: f.short || e.target.value.slice(0, 8),
            }))}
            placeholder="e.g. Health & fitness"
            onKeyDown={(e) => { if (e.key === 'Enter') onSave(); }}
          />
        </div>
        <div style={{ flex: '1 1 100px' }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Short label</div>
          <input
            className="field-input"
            type="text"
            value={form.short}
            onChange={(e) => setForm(f => ({ ...f, short: e.target.value.slice(0, 8) }))}
            placeholder="e.g. Health"
            maxLength={8}
          />
        </div>
      </div>

      {/* Color swatches */}
      <div style={{ marginBottom: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Color</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PRESET_COLORS.map(({ ink, tint }) => (
            <button
              key={ink}
              type="button"
              onClick={() => setColor(ink, tint)}
              title={ink}
              style={{
                width: 28, height: 28, borderRadius: '50%',
                background: ink, border: 'none', cursor: 'pointer',
                outline: form.ink === ink ? `3px solid ${ink}` : '3px solid transparent',
                outlineOffset: 2,
                transition: 'outline .1s, transform .1s',
                transform: form.ink === ink ? 'scale(1.18)' : 'scale(1)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={onSave}
          disabled={!form.name.trim()}
          style={{
            fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.10em',
            textTransform: 'uppercase', padding: '7px 16px',
            background: form.name.trim() ? form.ink : 'var(--rule)',
            color: '#fffaf0', border: 'none', borderRadius: 3,
            cursor: form.name.trim() ? 'pointer' : 'not-allowed',
          }}
        >{label}</button>
        <button type="button" onClick={onCancel} className="ghost-btn">Cancel</button>
      </div>
    </div>
  );
}
