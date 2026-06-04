# The Deadline

A local-first planning dashboard for turning a time-boxed goal into tracks, milestones, subtasks, notes, and a visual timeline.

The app is intentionally small: a single-page React/Vite app, a tiny Vite dev-server API, and one local JSON file for persistence. There is no database, account system, or hosted backend.

## Features

- Onboarding flow for choosing your deadline and focus tracks
- Swimlane timeline with month zoom and track focus mode
- Milestones with descriptions, subtasks, notes, completion state, and overdue status
- Track manager with custom names, short labels, colors, and goals
- Local JSON persistence through `data/state.json`

## Getting Started

Requirements:

- Node.js 18 or newer
- npm

Install dependencies:

```bash
npm install
```

Start the local app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On first run, the app creates your local planning data after onboarding. Your data is saved to `data/state.json`.

## Scripts

```bash
npm run dev      # start Vite at http://localhost:3000
npm run build    # create a production build in dist/
npm run preview  # preview the production build
```

## Data And Privacy

All user-created planning data is local to your machine.

During development, the Vite middleware in [vite.config.js](./vite.config.js) serves `/api/state` and writes to `data/state.json`. That file is ignored by git so private milestones, notes, goals, and completion history are not committed by default.

Production builds are static and do not include the dev-server persistence API. For now, this project is best used locally with `npm run dev`.

To reset your local data:

```bash
rm data/state.json
```

Then reload the app and complete onboarding again.

## Project Structure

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
vite.config.js
data/
  state.json      # created locally and ignored by git
```

## Notes For Contributors

- Keep persistence local-first unless the project explicitly grows a hosted backend.
- Do not commit `data/state.json`; it can contain private planning data.
- Do not commit generated folders such as `node_modules/` or `dist/`.
- Date strings are stored as `YYYY-MM-DD` and parsed with the app's local-date helpers to avoid timezone shifts.

## License

No open-source license has been selected yet. Add a license before treating the repository as reusable by others.
