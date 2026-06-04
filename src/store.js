import { newId } from './constants.js';

const API = '/api/state';

// ─── Hydrate ─────────────────────────────────────────────────────────────────
export function hydrate(list) {
  return list.map(m => ({
    ...m,
    progressPct: m.subtasks.length
      ? m.subtasks.filter(s => s.done).length / m.subtasks.length
      : 0,
  }));
}

// ─── Load / save (file-backed via /api/state) ────────────────────────────────
export async function loadState() {
  let data = null;
  try {
    const res = await fetch(API);
    data = await res.json();
  } catch {}

  return {
    milestones: hydrate(Array.isArray(data?.milestones) ? data.milestones : []),
    tracks:     Array.isArray(data?.tracks) ? data.tracks : [],
    planStart:  data?.planStart || null,
    planEnd:    data?.planEnd   || null,
  };
}

export async function saveState({ milestones, tracks, planStart, planEnd }) {
  const clean = milestones.map(({ progressPct: _, ...m }) => m);
  try {
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ milestones: clean, tracks, planStart, planEnd }),
    });
  } catch {}
}

// Re-hydrate after a pure transform (recomputes progressPct).
function commit(list) {
  return hydrate(list.map(({ progressPct: _, ...m }) => m));
}

// ─── Milestones ───────────────────────────────────────────────────────────────
export function addMilestone(list, fields) {
  const m = {
    id: newId(), track: fields.track, date: fields.date,
    title: fields.title, description: fields.description || '',
    major: !!fields.major,
    subtasks: (fields.subtasks || []).map(s => ({
      id: s.id || newId(), title: s.title, done: !!s.done,
    })),
    notes: fields.notes || '', done: false, doneAt: null,
  };
  return commit([...list, m]);
}

export function updateMilestone(list, id, fields) {
  return commit(list.map(m => m.id !== id ? m : {
    ...m,
    track:       fields.track       ?? m.track,
    date:        fields.date        ?? m.date,
    title:       fields.title       ?? m.title,
    description: fields.description ?? m.description,
    major:       fields.major       !== undefined ? !!fields.major : m.major,
    subtasks:    fields.subtasks    ?? m.subtasks,
    notes:       fields.notes       !== undefined ? fields.notes : m.notes,
    done:        fields.done        !== undefined ? !!fields.done : m.done,
    doneAt:      fields.doneAt      !== undefined ? fields.doneAt : m.doneAt,
  }));
}

export function deleteMilestone(list, id) {
  return commit(list.filter(m => m.id !== id));
}

export function deleteMilestonesForTrack(list, trackId) {
  return commit(list.filter(m => m.track !== trackId));
}

export function toggleSubtask(list, mid, sid) {
  return commit(list.map(m => m.id !== mid ? m : {
    ...m,
    subtasks: m.subtasks.map(s => s.id === sid ? { ...s, done: !s.done } : s),
  }));
}

export function toggleDone(list, mid) {
  return commit(list.map(m => m.id !== mid ? m : {
    ...m, done: !m.done, doneAt: m.done ? null : new Date().toISOString(),
  }));
}

export function updateNotes(list, mid, notes) {
  return commit(list.map(m => m.id === mid ? { ...m, notes } : m));
}

// ─── Tracks ───────────────────────────────────────────────────────────────────
export function addTrack(tracks, fields) {
  const t = {
    id:    newId(),
    name:  fields.name.trim(),
    short: (fields.short || fields.name).trim().slice(0, 8),
    ink:   fields.ink,
    tint:  fields.tint,
    goals: [],
  };
  return [...tracks, t];
}

export function updateTrack(tracks, id, fields) {
  return tracks.map(t => t.id !== id ? t : {
    ...t,
    name:  fields.name  !== undefined ? fields.name.trim()  : t.name,
    short: fields.short !== undefined ? fields.short.trim() : t.short,
    ink:   fields.ink   !== undefined ? fields.ink  : t.ink,
    tint:  fields.tint  !== undefined ? fields.tint : t.tint,
  });
}

export function updateTrackGoals(tracks, trackId, goals) {
  return tracks.map(t => t.id !== trackId ? t : { ...t, goals });
}

export function toggleGoal(tracks, trackId, goalId) {
  return tracks.map(t => t.id !== trackId ? t : {
    ...t,
    goals: (t.goals || []).map(g => g.id === goalId ? { ...g, done: !g.done } : g),
  });
}

export function deleteTrack(tracks, id) {
  return tracks.filter(t => t.id !== id);
}
