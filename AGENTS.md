# The Deadline - AGENTS.md

The Deadline is a local-first planning dashboard for deadline-driven goals. It is a single-page React app that runs on `localhost:3000` and persists user data to a local JSON file through Vite dev-server middleware.

## Running The App

```bash
npm install
npm run dev
```

The dev server exposes `/api/state` from `vite.config.js`. It reads and writes `data/state.json`.

There is no database and no separate backend process. A production `vite build` is static and does not include the dev-server persistence middleware.

## Public Repo Hygiene

- Never commit `data/state.json`; it can contain private milestones, notes, goals, and completion history.
- Do not commit `node_modules/`, `dist/`, `.DS_Store`, `.env*`, or local tool settings.
- Keep examples generic. Avoid personal goals, financial details, client names, or private planning data in committed docs or fixtures.

## Tech Stack

- Vite
- React 18
- Plain JavaScript
- Hand-written CSS in `src/index.css`
- Local JSON persistence in development

## File Map

```text
src/
  main.jsx
  App.jsx
  constants.js
  store.js
  index.css
  components/
    DeadlineEditor.jsx
    FocusView.jsx
    Footnote.jsx
    Header.jsx
    MilestoneDetail.jsx
    MilestoneForm.jsx
    Onboarding.jsx
    Timeline.jsx
    TrackGoals.jsx
    TrackManager.jsx
```

## Data Model

Milestones are persisted with:

```js
{
  id: string,
  track: string,
  date: 'YYYY-MM-DD',
  title: string,
  description: string,
  major: boolean,
  subtasks: [{ id: string, title: string, done: boolean }],
  notes: string,
  done: boolean,
  doneAt: string | null,
}
```

Tracks are persisted with:

```js
{
  id: string,
  name: string,
  short: string,
  ink: string,
  tint: string,
  goals: [{ id: string, title: string, done: boolean }],
}
```

`store.js` adds computed `progressPct` on load. Do not persist `progressPct`.

## State Pattern

All application state lives in `App.jsx`. Components receive data and callbacks; they do not call persistence directly.

The transform helpers in `store.js` are pure. Use setter callbacks such as:

```js
setMilestones(list => toggleSubtask(list, milestoneId, subtaskId));
setTracks(list => updateTrack(list, trackId, fields));
```

`loadState()` and `saveState()` are the only functions that talk to `/api/state`.

## Date Handling

Store local dates as `YYYY-MM-DD`. Use `parseDate(dateStr)` from `src/constants.js` instead of `new Date('YYYY-MM-DD')`, because the native constructor parses that shape as UTC and can shift dates in some timezones.

## Common Changes

- New milestone field: update `store.js`, `MilestoneForm.jsx`, and any display components that need it.
- New track field: update `store.js` and `TrackManager.jsx`.
- New view mode: extend `view` state in `App.jsx`, timeline controls, and `Timeline.jsx`.
- New color swatch: add a `{ ink, tint }` entry to `PRESET_COLORS` in `constants.js`.
