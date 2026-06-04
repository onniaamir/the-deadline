import { useState, Fragment } from 'react';
import { milestoneStatus, fmtShort, parseDate, isoDate } from '../constants.js';

const DAY_MS = 86400000;
const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function enumerateDays(win) {
  const out = [];
  let d = new Date(win.start.getFullYear(), win.start.getMonth(), win.start.getDate());
  while (d <= win.end) {
    out.push(new Date(d));
    d = new Date(d);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export default function Timeline({ plan, tracks, milestones, asof, view, focusTrack, onMilestoneClick, onZoomMonth, onFocusTrack, onAddAt, onOpenGoals }) {
  const win = computeWindow(view, plan);
  const visibleTracks = focusTrack ? tracks.filter(t => t.id === focusTrack) : tracks;

  return (
    <div className="timeline-wrap">
      <TimelineFrame
        tracks={visibleTracks}
        win={win}
        milestones={milestones}
        asof={asof}
        focusTrack={focusTrack}
        zoomable={view === 'all'}
        planMonths={plan.months}
        onMilestoneClick={onMilestoneClick}
        onZoomMonth={onZoomMonth}
        onFocusTrack={onFocusTrack}
        onAddAt={onAddAt}
        onOpenGoals={onOpenGoals}
      />
    </div>
  );
}

function computeWindow(view, plan) {
  if (view === 'all') return { start: plan.start, end: plan.end };
  const idx = Number(view);
  const m = plan.months[idx];
  if (!m) return { start: plan.start, end: plan.end };
  const start = new Date(m);
  const end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
  return {
    start: start < plan.start ? plan.start : start,
    end:   end   > plan.end   ? plan.end   : end,
  };
}

function TimelineFrame({ tracks, win, milestones, asof, focusTrack, zoomable, planMonths, onMilestoneClick, onZoomMonth, onFocusTrack, onAddAt, onOpenGoals }) {
  const W = 1408, padL = 208, padR = 184;
  const innerW = W - padL - padR;
  const laneH = focusTrack ? 180 : 140;
  const padT = 90, padB = 40;
  const H = padT + tracks.length * laneH + padB;

  const totalMs = win.end - win.start;
  const dayLevel = totalMs / DAY_MS <= 45;

  // Day-level uses a calendar-grid model: every day is an equal-width cell, and
  // labels + milestone dots align to cell centers (a paper-calendar strip).
  const days = dayLevel ? enumerateDays(win) : [];
  const cellW = dayLevel ? innerW / days.length : 0;
  const cellIndex = (d) => Math.round((d - win.start) / DAY_MS);
  const cellCenterX = (d) => padL + (cellIndex(d) + 0.5) * cellW;

  const xFor = (dateStr) => {
    const d = parseDate(dateStr);
    if (dayLevel) return Math.max(padL, Math.min(padL + innerW, cellCenterX(d)));
    const p = Math.max(0, Math.min(1, (d - win.start) / totalMs));
    return padL + p * innerW;
  };
  const inWindow = (m) => {
    const d = parseDate(m.date);
    return d >= win.start && d <= win.end;
  };

  // Click-to-add: map a local x (relative to the lane's left edge = padL) to the
  // day under the cursor — a calendar cell in day-level view, else the nearest day.
  const snapAddDate = (localX) => {
    if (dayLevel) {
      const i = Math.max(0, Math.min(days.length - 1, Math.floor(localX / cellW)));
      return days[i];
    }
    const p = Math.max(0, Math.min(1, localX / innerW));
    const d = new Date(win.start.getTime() + p * totalMs + DAY_MS / 2); // +12h → round to nearest day
    d.setHours(0, 0, 0, 0);
    if (d < win.start) return new Date(win.start);
    if (d > win.end)   return new Date(win.end);
    return d;
  };

  const ticks = dayLevel ? [] : buildTicks(win, totalMs, planMonths);
  let todayX = null;
  if (dayLevel) {
    if (days.some(d => sameDay(d, asof))) {
      todayX = cellCenterX(new Date(asof.getFullYear(), asof.getMonth(), asof.getDate()));
    }
  } else if (asof >= win.start && asof <= win.end) {
    todayX = padL + Math.max(0, Math.min(1, (asof - win.start) / totalMs)) * innerW;
  }

  return (
    <div style={{ position: 'relative', width: W, height: H, margin: '0 auto' }}>
      {/* Weekend shading + week seams (day-level only), behind the lanes */}
      {dayLevel && (
        <DayGrid days={days} cellW={cellW} padL={padL} padT={padT} laneH={laneH} laneCount={tracks.length} />
      )}

      {/* Axis */}
      {dayLevel ? (
        <CalendarStrip days={days} cellW={cellW} padL={padL} innerW={innerW} padT={padT} asof={asof} />
      ) : (
        <div style={{ position: 'absolute', top: padT - 36, left: padL, width: innerW, height: 28, borderBottom: '1px solid var(--rule)' }}>
          {ticks.map((t, i) => {
            const p = (t.date - win.start) / totalMs;
            const clickable = zoomable && t.monthIdx != null;
            return (
              <div key={i} style={{ position: 'absolute', left: `${p * 100}%`, bottom: -1, height: t.major ? 8 : 4, borderLeft: '1px solid var(--rule)' }}>
                {clickable ? (
                  <button
                    className="month-tick-btn eyebrow"
                    onClick={() => onZoomMonth(t.monthIdx)}
                    title={`Zoom to ${t.label}`}
                  >
                    {t.label}
                  </button>
                ) : (
                  <div className="eyebrow" style={{ position: 'absolute', left: 5, bottom: 9, whiteSpace: 'nowrap', fontSize: 10, opacity: t.major ? 1 : 0.55 }}>
                    {t.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Lanes */}
      {tracks.map((t, i) => {
        const y  = padT + i * laneH;
        const cy = y + laneH / 2;
        const allMs = milestones
          .filter(m => m.track === t.id)
          .sort((a, b) => parseDate(a.date) - parseDate(b.date));
        const visible = allMs.filter(inWindow);

        return (
          <TrackLane
            key={t.id}
            track={t}
            cy={cy}
            padL={padL} innerW={innerW}
            allMs={allMs} visibleMs={visible}
            win={win} xFor={xFor}
            asof={asof}
            isFocused={!!focusTrack}
            snapAddDate={snapAddDate}
            onMilestoneClick={onMilestoneClick}
            onFocusTrack={onFocusTrack}
            onAddAt={onAddAt}
            onOpenGoals={onOpenGoals}
          />
        );
      })}

      {/* Today line */}
      {todayX !== null && (
        <TodayLine x={todayX} padT={padT} laneCount={tracks.length} laneH={laneH} win={win} asof={asof} totalMs={totalMs} dayLevel={dayLevel} />
      )}
    </div>
  );
}

function buildTicks(win, totalMs, planMonths) {
  const out = [];
  if ((win.end - win.start) / 86400000 > 45) {
    let d = new Date(win.start.getFullYear(), win.start.getMonth(), 1);
    while (d <= win.end) {
      if (d >= win.start) {
        const monthIdx = planMonths.findIndex(
          pm => pm.getFullYear() === d.getFullYear() && pm.getMonth() === d.getMonth()
        );
        out.push({
          date: new Date(d),
          label: d.toLocaleDateString('en-US', { month: 'short' }),
          major: true,
          monthIdx: monthIdx >= 0 ? monthIdx : null,
        });
      }
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    }
  } else {
    let d = new Date(win.start);
    while (d <= win.end) {
      const isFirst  = d.getTime() === win.start.getTime();
      const isLast   = d.getTime() === win.end.getTime();
      const isSunday = d.getDay() === 0;
      if (isFirst || isLast) {
        out.push({ date: new Date(d), label: String(d.getDate()), major: true });
      } else if (isSunday) {
        out.push({ date: new Date(d), label: `${d.getDate()} Sun`, major: true });
      }
      d = new Date(d); d.setDate(d.getDate() + 1);
    }
  }
  return out;
}

// Weekend shading + week-seam lines drawn behind the lanes (day-level only).
function DayGrid({ days, cellW, padL, padT, laneH, laneCount }) {
  const top = padT - 4;
  const height = laneCount * laneH + 4;
  return (
    <>
      {days.map((d, i) => {
        const weekend = d.getDay() === 5 || d.getDay() === 6; // Fri–Sat (Israel)
        const weekSeam = d.getDay() === 0 && i > 0; // Sunday starts a new week
        const left = padL + i * cellW;
        return (
          <Fragment key={i}>
            {weekend && (
              <div style={{ position: 'absolute', left, top, width: cellW, height, background: 'rgba(80,60,30,0.06)', pointerEvents: 'none' }} />
            )}
            {weekSeam && (
              <div style={{ position: 'absolute', left, top, width: 1, height, background: 'rgba(80,60,30,0.13)', pointerEvents: 'none' }} />
            )}
          </Fragment>
        );
      })}
    </>
  );
}

// Paper-calendar header: weekday letter above, date number below, per day.
function CalendarStrip({ days, cellW, padL, innerW, padT, asof }) {
  return (
    <div style={{ position: 'absolute', top: padT - 50, left: padL, width: innerW, height: 44, borderBottom: '1px solid var(--rule)' }}>
      {days.map((d, i) => {
        const isToday = sameDay(d, asof);
        const isWeekend = d.getDay() === 5 || d.getDay() === 6; // Fri–Sat (Israel)
        return (
          <div key={i} style={{ position: 'absolute', left: i * cellW, width: cellW, top: 0, textAlign: 'center' }}>
            <div className="eyebrow" style={{ fontSize: 9, lineHeight: 1, marginBottom: 5, opacity: isWeekend ? 0.4 : 0.62 }}>
              {WEEKDAY_LETTERS[d.getDay()]}
            </div>
            {isToday ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 22, height: 22, borderRadius: '50%',
                border: '1.5px solid var(--red-ink)', color: 'var(--red-ink)',
                fontFamily: 'var(--serif)', fontSize: 13, lineHeight: 1, fontWeight: 500,
              }}>
                {d.getDate()}
              </span>
            ) : (
              <span style={{
                fontFamily: 'var(--serif)', fontSize: 15, lineHeight: '22px',
                color: 'var(--ink)', opacity: isWeekend ? 0.55 : 1,
              }}>
                {d.getDate()}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TrackLane({ track: t, cy, padL, innerW, allMs, visibleMs, win, xFor, asof, isFocused, snapAddDate, onMilestoneClick, onFocusTrack, onAddAt, onOpenGoals }) {
  const goals = t.goals || [];
  const laneH = isFocused ? 180 : 140;
  const [hoverX, setHoverX] = useState(null);
  // Vertical band that's clickable — centered on the lane line, kept narrow so it
  // doesn't swallow clicks on milestone labels above/below.
  const BAND = 60;

  return (
    <>
      {/* Gutter label — clicking the track name sets focus */}
      <div style={{ position: 'absolute', left: 24, top: cy - 14, width: padL - 36, textAlign: 'left' }}>
        <button
          onClick={() => onFocusTrack(isFocused ? null : t.id)}
          title={isFocused ? 'Show all tracks' : `Focus on ${t.name}`}
          style={{
            fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 500,
            letterSpacing: '-0.01em', color: t.ink,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            textAlign: 'left',
            textDecoration: 'none',
            borderBottom: `1px dotted ${isFocused ? t.ink : 'transparent'}`,
            transition: 'border-color .15s, opacity .15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderBottomColor = t.ink; e.currentTarget.style.opacity = '0.75'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderBottomColor = isFocused ? t.ink : 'transparent'; e.currentTarget.style.opacity = '1'; }}
        >
          {t.name}
        </button>
      </div>

      {/* Lane rule */}
      <div style={{ position: 'absolute', left: padL, top: cy, width: innerW, height: 1, background: 'rgba(80,60,30,0.18)' }} />

      {/* Click-to-add zone — click anywhere along the lane to start a new
          milestone on this track, pre-dated to the clicked position. Sits under
          the milestone dots (rendered after) so existing dots stay clickable. */}
      {onAddAt && (
        <div
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHoverX(e.clientX - r.left); }}
          onMouseLeave={() => setHoverX(null)}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onAddAt(t.id, isoDate(snapAddDate(e.clientX - r.left)));
          }}
          style={{ position: 'absolute', left: padL, top: cy - BAND / 2, width: innerW, height: BAND, cursor: 'pointer', background: 'transparent' }}
        >
          {hoverX !== null && (() => {
            const dd = snapAddDate(hoverX);
            const sx = xFor(isoDate(dd)) - padL;
            return (
              <>
                <div style={{ position: 'absolute', left: sx, top: BAND / 2, transform: 'translate(-50%, -50%)', width: 14, height: 14, borderRadius: '50%', border: `2px dashed ${t.ink}`, opacity: 0.7, pointerEvents: 'none' }} />
                <div className="eyebrow" style={{
                  position: 'absolute', left: sx, top: BAND / 2 - 14,
                  transform: 'translate(-50%, -100%)',
                  whiteSpace: 'nowrap', pointerEvents: 'none',
                  color: t.ink,
                  background: t.tint,
                  border: `1.5px solid ${t.ink}`,
                  borderRadius: 20,
                  padding: '2px 8px',
                  fontSize: 10,
                  opacity: 0.95,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.10)',
                  zIndex: 10,
                }}>
                  {fmtShort(dd)}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Milestones */}
      {visibleMs.map((m, mi) => (
        <MilestoneDot
          key={m.id}
          m={m} track={t}
          x={xFor(m.date)} cy={cy}
          below={mi % 2 === 0}
          status={milestoneStatus(m, asof)}
          bounds={{ left: padL, right: padL + innerW }}
          onClick={() => onMilestoneClick(m.id)}
        />
      ))}

      {/* Goals zone — always visible at the right end, clickable */}
      <div style={{
        position: 'absolute',
        left: padL + innerW,
        top: cy - laneH / 2 + 12,
        width: 1,
        height: laneH - 24,
        background: t.ink,
        opacity: 0.15,
        pointerEvents: 'none',
      }} />
      <GoalsZone
        track={t}
        goals={goals}
        cy={cy}
        laneH={laneH}
        x={padL + innerW + 1}
        width={176}
        onOpen={() => onOpenGoals(t.id)}
      />
    </>
  );
}

function GoalsZone({ track, goals, cy, laneH, x, width, onOpen }) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute',
        left: x,
        top: cy - laneH / 2,
        width,
        height: laneH,
        background: hovered ? track.tint : 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: '0 10px',
        textAlign: 'left',
        transition: 'background .15s',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      {goals.length === 0 ? (
        <div style={{
          fontFamily: 'var(--mono)',
          fontSize: 10,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: track.ink,
          fontWeight: 700,
          opacity: hovered ? 1 : 0.78,
          transform: hovered ? 'translateX(2px)' : 'translateX(0)',
          transition: 'opacity .15s, transform .15s',
        }}>
          Set goals →
        </div>
      ) : (
        <>
          {goals.slice(0, 5).map(g => (
            <div key={g.id} style={{
              fontFamily: 'var(--serif)',
              fontSize: 11,
              lineHeight: 1.3,
              color: track.ink,
              opacity: g.done ? 0.4 : 0.75,
              textDecoration: g.done ? 'line-through' : 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {g.title}
            </div>
          ))}
          {goals.length > 5 && (
            <div style={{
              fontFamily: 'var(--mono)', fontSize: 9,
              letterSpacing: '0.08em',
              color: track.ink, opacity: 0.45,
            }}>
              +{goals.length - 5} more
            </div>
          )}
        </>
      )}
    </button>
  );
}

function MilestoneDot({ m, track, x, cy, below, status, bounds, onClick }) {
  const isDone = status === 'done';
  const isOverdue = status === 'overdue';

  const dotSize    = 14;
  const dotBoxSize = dotSize + 12; // 26 — the clickable dot button size
  const LABEL_W    = 170;
  const HALF       = LABEL_W / 2;
  const dotColor   = isOverdue ? 'var(--red-ink)' : track.ink;
  const dotBorder  = isOverdue ? 'var(--red-ink)' : track.ink;

  // Center the label on its own dot. Labels sit above/below the lane so small
  // overflow into the gutter or goals zone doesn't visually conflict with other elements.
  const labelLeft = x - HALF;
  const textAlign = 'center';

  // Gap between dot edge and label edge — matches original (dotBoxSize/2 - 2 = 11px)
  const gap = dotBoxSize / 2 - 2;

  return (
    <>
      {/* Label is clickable (opens the milestone) and captures pointer events so
          hovering the label text does not show the click-to-add ghost. */}
      <div
        onClick={onClick}
        style={{
        position: 'absolute',
        left: labelLeft,
        top: cy,
        // below: push label top just past the dot bottom
        // above: push label bottom just past the dot top (using negative 100%)
        transform: below ? `translateY(${gap}px)` : `translateY(calc(-100% - ${gap}px))`,
        width: LABEL_W,
        textAlign,
        cursor: 'pointer',
      }}>
          <div style={{
            fontSize: 13, lineHeight: 1.25, color: 'var(--ink)',
            fontWeight: 500,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>{m.title}</div>
          {m.subtasks.length > 0 && !isDone && (
            <div style={{
              margin: textAlign === 'center' ? '5px auto 0' : textAlign === 'right' ? '5px 0 0 auto' : '5px auto 0 0',
              width: 72, height: 2, background: '#e9dfc7', borderRadius: 1,
            }}>
              <div style={{ width: `${m.progressPct * 100}%`, height: '100%', background: isOverdue ? 'var(--red-ink)' : track.ink, borderRadius: 1 }} />
            </div>
          )}
      </div>

      {/* Dot button — sized to just the dot so it doesn't block the add zone */}
      <button
        onClick={onClick}
        title={`${m.title} · ${fmtShort(m.date)}`}
        style={{
          position: 'absolute', left: x, top: cy,
          transform: 'translate(-50%, -50%)',
          width: dotBoxSize, height: dotBoxSize,
          background: 'transparent', border: 'none', cursor: 'pointer',
          padding: 0, font: 'inherit', color: 'inherit',
        }}
        className="milestone-btn"
      >
        <div style={{ position: 'relative', width: dotBoxSize, height: dotBoxSize }}>
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            width: dotSize, height: dotSize, borderRadius: '50%',
            background: isDone ? dotColor : 'transparent', border: `2px solid ${dotBorder}`,
            transform: 'translate(-50%, -50%)',
          }} />
          {isDone && (
            <svg style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
              width={dotSize - 2} height={dotSize - 2} viewBox="0 0 16 16">
              <path d="M3.5 8.5 L7 12 L13 5" fill="none" stroke="var(--paper)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {isOverdue && !isDone && (
            <div style={{
              position: 'absolute', top: -4, right: -4,
              width: 14, height: 14, borderRadius: '50%',
              background: 'var(--red-ink)', color: 'var(--paper-2)',
              fontSize: 10, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'ui-sans-serif, system-ui, sans-serif',
            }}>!</div>
          )}
        </div>
      </button>
    </>
  );
}

function TodayLine({ x, padT, laneCount, laneH, win, asof, totalMs, dayLevel }) {
  // Day-level already rings today's number in the calendar strip, so skip the
  // floating badge (it would collide with the date header) and start below it.
  if (dayLevel) {
    return (
      <div style={{ position: 'absolute', top: padT - 4, height: laneCount * laneH + 4, left: x, width: 1, background: 'var(--red-ink)', opacity: 0.35 }} />
    );
  }
  const p = (asof - win.start) / totalMs;
  const atLeft = p < 0.06, atRight = p > 0.94;
  const anchor = atLeft  ? { left: 4, transform: 'none' }
               : atRight ? { right: 4, transform: 'none' }
               :           { left: '50%', transform: 'translateX(-50%)' };
  return (
    <div style={{ position: 'absolute', top: padT - 22, height: laneCount * laneH + 28, left: x, width: 1, background: 'var(--red-ink)', opacity: 0.35 }}>
      <div style={{
        position: 'absolute', top: -34, ...anchor,
        color: 'var(--red-ink)', opacity: 0.85,
        fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.14em', whiteSpace: 'nowrap',
      }}>
        TODAY · {fmtShort(asof).toUpperCase()}
      </div>
    </div>
  );
}
