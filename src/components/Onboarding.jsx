import { useState } from 'react';
import { PRESET_COLORS, isoDate, newId } from '../constants.js';

export default function Onboarding({ onComplete }) {
  const [step,      setStep]      = useState(1);
  const [deadline,  setDeadline]  = useState('');
  const [tracks,    setTracks]    = useState([]);
  const [newName,   setNewName]   = useState('');
  const [colorIdx,  setColorIdx]  = useState(0);

  const today      = new Date();
  const todayStr   = isoDate(today);
  const color      = PRESET_COLORS[colorIdx % PRESET_COLORS.length];
  const daysAway   = deadline
    ? Math.round((new Date(deadline + 'T00:00:00') - today) / 86400000)
    : null;
  const deadlineFmt = deadline
    ? new Date(deadline + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  const addTrack = () => {
    const name = newName.trim();
    if (!name) return;
    setTracks(prev => [...prev, { id: newId(), name, short: name.slice(0, 8), ink: color.ink, tint: color.tint, goals: [] }]);
    setNewName('');
    setColorIdx(i => (i + 1) % PRESET_COLORS.length);
  };

  const handleComplete = () => {
    let final = tracks;
    if (newName.trim()) {
      final = [...tracks, { id: newId(), name: newName.trim(), short: newName.trim().slice(0, 8), ink: color.ink, tint: color.tint, goals: [] }];
    }
    if (!deadline || final.length === 0) return;
    const now = new Date();
    const planStart = isoDate(now);
    onComplete({ planStart, planEnd: deadline, tracks: final });
  };

  const wrap = {
    minHeight: '100vh',
    background: 'var(--paper)',
    backgroundImage: 'radial-gradient(rgba(80,60,30,0.055) 1px, transparent 1px)',
    backgroundSize: '3px 3px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px',
  };

  const heading = {
    fontFamily: 'var(--serif)',
    fontWeight: 400,
    fontSize: 44,
    lineHeight: 1.05,
    letterSpacing: '-0.02em',
    margin: '0 0 14px',
  };

  const sub = {
    fontFamily: 'var(--serif)',
    fontSize: 17,
    color: 'var(--muted)',
    margin: '0 0 32px',
    lineHeight: 1.55,
  };

  // ── Step 1: pick deadline ─────────────────────────────────────────────────
  if (step === 1) {
    return (
      <div style={wrap}>
        <div style={{ width: '100%', maxWidth: 500 }}>
          <div className="eyebrow" style={{ marginBottom: 18, opacity: 0.45 }}>
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <h1 style={heading}>
            When's your<br />
            <em style={{ fontStyle: 'italic', color: 'var(--red-ink)' }}>deadline?</em>
          </h1>
          <p style={sub}>
            Pick the date you're working toward. The timeline will stretch from today to that day.
          </p>

          <input
            type="date"
            className="field-input"
            value={deadline}
            min={todayStr}
            autoFocus
            onChange={(e) => setDeadline(e.target.value)}
            style={{ fontSize: 16, fontFamily: 'var(--mono)', marginBottom: 16, padding: '12px 16px' }}
          />

          {daysAway !== null && (
            <p style={{ fontFamily: 'var(--serif)', fontSize: 15, color: 'var(--muted)', margin: '0 0 28px', lineHeight: 1.5 }}>
              {daysAway > 0
                ? <><em style={{ color: 'var(--red-ink)', fontStyle: 'normal' }}>{daysAway} day{daysAway === 1 ? '' : 's'}</em> to work with.</>
                : <em style={{ color: 'var(--red-ink)', fontStyle: 'normal' }}>That date has already passed.</em>
              }
            </p>
          )}

          <button
            className="primary-btn"
            disabled={!deadline || daysAway === null || daysAway <= 0}
            onClick={() => setStep(2)}
            style={{ opacity: (!deadline || daysAway <= 0) ? 0.4 : 1 }}
          >
            Continue →
          </button>
        </div>
      </div>
    );
  }

  // ── Step 2: add tracks ────────────────────────────────────────────────────
  return (
    <div style={wrap}>
      <div style={{ width: '100%', maxWidth: 540 }}>
        <div className="eyebrow" style={{ marginBottom: 18, opacity: 0.45 }}>
          <em style={{ color: 'var(--red-ink)', fontStyle: 'normal' }}>{daysAway} day{daysAway === 1 ? '' : 's'}</em>
          {' '}until {deadlineFmt}
        </div>
        <h1 style={heading}>
          What are you<br />
          <em style={{ fontStyle: 'italic', color: 'var(--red-ink)' }}>working toward?</em>
        </h1>
        <p style={sub}>
          Add the areas you want to track — like "Find a job" or "Learn to code". You can always add more later.
        </p>

        {/* Added tracks */}
        {tracks.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
            {tracks.map(t => (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 14px',
                border: `1.5px solid ${t.ink}`,
                borderRadius: 3,
                background: t.tint,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.ink, flexShrink: 0 }} />
                <span style={{ fontFamily: 'var(--serif)', fontSize: 17, color: t.ink, flex: 1 }}>{t.name}</span>
                <button
                  onClick={() => setTracks(prev => prev.filter(x => x.id !== t.id))}
                  aria-label={`Remove ${t.name}`}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.ink, opacity: 0.55, fontSize: 18, padding: '0 2px', lineHeight: 1 }}
                >×</button>
              </div>
            ))}
          </div>
        )}

        {/* Name input + add button */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            type="text"
            className="field-input"
            placeholder="Name your focus area…"
            value={newName}
            autoFocus
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTrack(); } }}
            style={{ flex: 1, fontSize: 15, borderColor: newName.trim() ? color.ink : undefined }}
          />
          <button
            className="ghost-btn"
            onClick={addTrack}
            disabled={!newName.trim()}
            style={{ opacity: newName.trim() ? 1 : 0.4 }}
          >+ Add</button>
        </div>

        {/* Color swatches */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 36 }}>
          {PRESET_COLORS.map((c, i) => (
            <button
              key={i}
              onClick={() => setColorIdx(i)}
              aria-label={`Color option ${i + 1}`}
              style={{
                width: 22, height: 22, borderRadius: '50%',
                background: c.ink,
                border: (colorIdx % PRESET_COLORS.length) === i ? '2.5px solid var(--ink)' : '2.5px solid transparent',
                padding: 0, cursor: 'pointer', outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color .12s',
              }}
            />
          ))}
        </div>

        {/* Footer buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            className="ghost-btn"
            onClick={() => setStep(1)}
            style={{ opacity: 0.55 }}
          >← Back</button>
          <button
            className="primary-btn"
            disabled={tracks.length === 0 && !newName.trim()}
            onClick={handleComplete}
            style={{ opacity: (tracks.length === 0 && !newName.trim()) ? 0.4 : 1 }}
          >
            {tracks.length > 0 || newName.trim() ? "Let's go →" : 'Add a track to continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
