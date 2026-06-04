export const PLAN = {
  start: new Date('2026-05-01T00:00:00'),
  end:   new Date('2026-10-29T00:00:00'),
};
PLAN.totalDays = Math.round((PLAN.end - PLAN.start) / 86400000);

export function computePlanMonths(start, end) {
  const out = [];
  let d = new Date(start.getFullYear(), start.getMonth(), 1);
  while (d <= end) {
    out.push(new Date(d));
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  }
  return out;
}

// Color palette for the track color picker
export const PRESET_COLORS = [
  { ink: '#3f8a5e', tint: '#e3efe7' },
  { ink: '#3766c4', tint: '#e1e9f5' },
  { ink: '#c47a37', tint: '#f4ebde' },
  { ink: '#7a4ac4', tint: '#ece2f4' },
  { ink: '#b03a3a', tint: '#f2e2e2' },
  { ink: '#b8962e', tint: '#f5f0de' },
  { ink: '#2e8fa8', tint: '#daeef3' },
  { ink: '#a83c7e', tint: '#f4ddef' },
  { ink: '#5a5a5a', tint: '#e8e8e8' },
  { ink: '#7a4a2a', tint: '#f0e4d6' },
  { ink: '#2e7a2e', tint: '#d8efd8' },
  { ink: '#1e6e8a', tint: '#d8ebf5' },
];

const DAY = 86400000;

// Parse a YYYY-MM-DD string as local midnight — avoids UTC-offset day-shift bugs
export function parseDate(dateStr) {
  if (!dateStr) return new Date();
  return new Date(dateStr + 'T00:00:00');
}

export const fmtShort = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const fmtLong  = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const fmtMonth = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export function milestoneStatus(m, asof) {
  if (m.done) return 'done';
  const due = parseDate(m.date);
  const asofDay = new Date(asof.getFullYear(), asof.getMonth(), asof.getDate());
  if (due < asofDay) return 'overdue';
  const ms = due - asof;
  if (ms < 7 * DAY) return 'thisweek';
  if (ms < 30 * DAY) return 'soon';
  return 'upcoming';
}

export function asOfPct(asof, plan = PLAN) {
  return Math.max(0, Math.min(1, (asof - plan.start) / (plan.end - plan.start)));
}

export function elapsedDays(asof, plan = PLAN) {
  return Math.max(0, Math.round((asof - plan.start) / DAY));
}

export function isoDate(d) {
  const dt = new Date(d);
  const y  = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, '0');
  const dy = String(dt.getDate()).padStart(2, '0');
  return `${y}-${mo}-${dy}`;
}

export function daysFromAsof(dateStr, asof) {
  const d = Math.round((parseDate(dateStr) - asof) / DAY);
  if (d === 0) return 'today';
  if (d > 0) return `in ${d} day${d === 1 ? '' : 's'}`;
  return `${-d} day${-d === 1 ? '' : 's'} overdue`;
}

export function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}
