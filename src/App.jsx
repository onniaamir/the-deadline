import { useState, useMemo, useEffect } from 'react';
import { computePlanMonths, fmtMonth, parseDate } from './constants.js';
import {
  loadState, saveState,
  addMilestone, updateMilestone, deleteMilestone, deleteMilestonesForTrack,
  toggleSubtask, toggleDone, updateNotes,
  addTrack, updateTrack, deleteTrack, updateTrackGoals, toggleGoal,
} from './store.js';
import Header          from './components/Header.jsx';
import Timeline        from './components/Timeline.jsx';
import MilestoneDetail from './components/MilestoneDetail.jsx';
import MilestoneForm   from './components/MilestoneForm.jsx';
import TrackManager    from './components/TrackManager.jsx';
import TrackGoals      from './components/TrackGoals.jsx';
import FocusView       from './components/FocusView.jsx';
import Footnote        from './components/Footnote.jsx';
import Onboarding      from './components/Onboarding.jsx';
import DeadlineEditor  from './components/DeadlineEditor.jsx';

export default function App() {
  const [milestones,   setMilestones]   = useState([]);
  const [tracks,       setTracks]       = useState([]);
  const [asof]                          = useState(() => new Date());
  const [loaded,       setLoaded]       = useState(false);
  const [planStart,    setPlanStart]    = useState(null);
  const [planEnd,      setPlanEnd]      = useState(null);
  const [view,         setView]         = useState('all');
  const [focusTrack,   setFocusTrack]   = useState(null);
  const [openId,       setOpenId]       = useState(null);
  const [formState,    setFormState]    = useState(null);
  const [showTrackMgr,     setShowTrackMgr]     = useState(false);
  const [openGoalsTrackId, setOpenGoalsTrackId] = useState(null);
  const [showDeadlineEditor, setShowDeadlineEditor] = useState(false);

  const plan = useMemo(() => {
    if (!planStart || !planEnd) return null;
    const start  = parseDate(planStart);
    const end    = parseDate(planEnd);
    const months = computePlanMonths(start, end);
    return { start, end, months };
  }, [planStart, planEnd]);

  // Load from the file-backed API on mount.
  useEffect(() => {
    loadState().then(({ milestones, tracks, planStart, planEnd }) => {
      setMilestones(milestones);
      setTracks(tracks);
      setPlanStart(planStart);
      setPlanEnd(planEnd);
      setLoaded(true);
    });
  }, []);

  // Persist every change back to the file (after the initial load).
  // Guard: never overwrite an existing plan with an empty state — this can
  // happen transiently when Vite HMR causes a full re-mount before loadState
  // resolves. We require at least one of milestones/tracks to be non-empty,
  // OR planEnd to be absent (genuine first-run with no data yet).
  useEffect(() => {
    if (!loaded) return;
    if (planEnd && milestones.length === 0 && tracks.length === 0) return;
    saveState({ milestones, tracks, planStart, planEnd });
  }, [milestones, tracks, planStart, planEnd, loaded]);

  const openMilestone = useMemo(
    () => milestones.find(m => m.id === openId) || null,
    [milestones, openId]
  );

  const focusedTrack = useMemo(
    () => focusTrack ? tracks.find(t => t.id === focusTrack) || null : null,
    [tracks, focusTrack]
  );

  // ── Milestone handlers ────────────────────────────────────────────────────
  const handleToggleSubtask   = (mid, sid) => setMilestones(list => toggleSubtask(list, mid, sid));
  const handleToggleDone      = (mid)      => setMilestones(list => toggleDone(list, mid));
  const handleUpdateNotes     = (mid, n)   => setMilestones(list => updateNotes(list, mid, n));
  const handleDeleteMilestone = (mid) => {
    setMilestones(list => deleteMilestone(list, mid));
    setOpenId(null);
  };
  const handleOpenEdit = (id) => {
    setOpenId(null);
    setFormState({ mode: 'edit', id });
  };
  // Click-to-add: open the New Milestone form with a track + date pre-selected.
  const handleAddAt = (trackId, dateStr) => {
    setFormState({ mode: 'add', track: trackId, date: dateStr });
  };
  const handleFormSave = (fields) => {
    if (formState.mode === 'add') {
      setMilestones(list => addMilestone(list, fields));
    } else {
      const existing = milestones.find(m => m.id === formState.id);
      setMilestones(list => updateMilestone(list, formState.id, {
        ...fields,
        notes:  existing?.notes  ?? '',
        done:   existing?.done   ?? false,
        doneAt: existing?.doneAt ?? null,
      }));
    }
    setFormState(null);
  };

  // ── Track handlers ────────────────────────────────────────────────────────
  const handleAddTrack        = (fields)          => setTracks(t => addTrack(t, fields));
  const handleUpdateTrack     = (id, fields)       => setTracks(t => updateTrack(t, id, fields));
  const handleUpdateTrackGoals = (trackId, goals)  => setTracks(t => updateTrackGoals(t, trackId, goals));
  const handleToggleGoal       = (trackId, goalId) => setTracks(t => toggleGoal(t, trackId, goalId));
  const handleDeleteTrack = (id) => {
    setMilestones(list => deleteMilestonesForTrack(list, id));
    setTracks(t => deleteTrack(t, id));
    if (focusTrack === id) setFocusTrack(null);
    if (openGoalsTrackId === id) setOpenGoalsTrackId(null);
  };

  const handleFocusTrack = (id) => {
    setFocusTrack(id);
  };

  // ── Onboarding ────────────────────────────────────────────────────────────
  const handleOnboardingComplete = ({ planStart, planEnd, tracks }) => {
    setPlanStart(planStart);
    setPlanEnd(planEnd);
    setTracks(tracks);
  };

  if (!loaded) return null;
  if (!planEnd) return <Onboarding onComplete={handleOnboardingComplete} />;

  const monthCount = plan.months.length;
  const selectedMonth = view === 'all' ? null : plan.months[Number(view)] || null;

  return (
    <div style={{ position: 'relative', maxWidth: 1408, margin: '0 auto' }}>
      <PaperGrain />

      <Header
        plan={plan}
        asof={asof}
        onOpenTracks={() => setShowTrackMgr(true)}
        onAddMilestone={() => setFormState({ mode: 'add', track: focusedTrack?.id || tracks[0]?.id })}
        onEditDeadline={() => setShowDeadlineEditor(true)}
      />

      <ActiveFilters
        selectedMonth={selectedMonth}
        focusedTrack={focusedTrack}
        monthCount={monthCount}
        onClearMonth={() => setView('all')}
        onClearTrack={() => setFocusTrack(null)}
      />

      <Timeline
        plan={plan}
        tracks={tracks}
        milestones={milestones}
        asof={asof}
        view={view}
        focusTrack={focusTrack}
        onMilestoneClick={(id) => setOpenId(id)}
        onZoomMonth={(idx) => setView(String(idx))}
        onFocusTrack={handleFocusTrack}
        onAddAt={handleAddAt}
        onOpenGoals={(trackId) => setOpenGoalsTrackId(trackId)}
      />

      {focusedTrack && (
        <FocusView
          plan={plan}
          track={focusedTrack}
          onUpdateGoals={handleUpdateTrackGoals}
          onToggleGoal={handleToggleGoal}
        />
      )}

      <Footnote milestones={milestones} asof={asof} />

      {openMilestone && (
        <MilestoneDetail
          tracks={tracks}
          milestone={openMilestone}
          asof={asof}
          onClose={() => setOpenId(null)}
          onToggleSubtask={handleToggleSubtask}
          onToggleDone={handleToggleDone}
          onUpdateNotes={handleUpdateNotes}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteMilestone}
        />
      )}

      {formState && (
        <MilestoneForm
          plan={plan}
          tracks={tracks}
          initialMilestone={formState.mode === 'edit'
            ? milestones.find(m => m.id === formState.id)
            : null}
          initialTrack={formState.mode === 'add' ? formState.track : null}
          initialDate={formState.mode === 'add' ? formState.date : null}
          onSave={handleFormSave}
          onCancel={() => setFormState(null)}
        />
      )}

      {openGoalsTrackId && (() => {
        const t = tracks.find(tr => tr.id === openGoalsTrackId);
        return t ? (
          <TrackGoals
            track={t}
            plan={plan}
            onClose={() => setOpenGoalsTrackId(null)}
            onUpdateGoals={handleUpdateTrackGoals}
            onToggleGoal={handleToggleGoal}
          />
        ) : null;
      })()}

      {showTrackMgr && (
        <TrackManager
          tracks={tracks}
          milestones={milestones}
          onClose={() => setShowTrackMgr(false)}
          onAdd={handleAddTrack}
          onUpdate={handleUpdateTrack}
          onDelete={handleDeleteTrack}
        />
      )}

      {showDeadlineEditor && (
        <DeadlineEditor
          planStart={planStart}
          planEnd={planEnd}
          onClose={() => setShowDeadlineEditor(false)}
          onSave={(date) => {
            setPlanEnd(date);
            setView('all');
            setShowDeadlineEditor(false);
          }}
        />
      )}
    </div>
  );
}

function ActiveFilters({ selectedMonth, focusedTrack, monthCount, onClearMonth, onClearTrack }) {
  if (!selectedMonth && !focusedTrack) return null;

  return (
    <div className="active-filter-bar" aria-label="Active timeline filters">
      <div className="eyebrow" style={{ opacity: 0.56 }}>Showing</div>

      {selectedMonth && (
        <FilterChip
          label={fmtMonth(selectedMonth)}
          title={`Remove ${fmtMonth(selectedMonth)} filter`}
          onClear={onClearMonth}
        />
      )}

      {focusedTrack && (
        <FilterChip
          label={focusedTrack.name}
          color={focusedTrack.ink}
          title={`Remove ${focusedTrack.name} filter`}
          onClear={onClearTrack}
        />
      )}

      <div className="eyebrow" style={{ opacity: 0.42 }}>
        {monthCount} month plan
      </div>
    </div>
  );
}

function FilterChip({ label, color, title, onClear }) {
  return (
    <div className="filter-chip" style={color ? { '--filter-color': color } : undefined}>
      {color && <span className="filter-chip__dot" aria-hidden="true" />}
      <span>{label}</span>
      <button
        className="filter-chip__clear"
        type="button"
        aria-label={title}
        title={title}
        onClick={onClear}
      >
        ×
      </button>
    </div>
  );
}

function PaperGrain() {
  return (
    <div style={{
      position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
      backgroundImage: 'radial-gradient(rgba(80,60,30,0.055) 1px, transparent 1px)',
      backgroundSize: '3px 3px',
    }} />
  );
}
