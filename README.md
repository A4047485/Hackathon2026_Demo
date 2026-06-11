# StellaSignal Demo Web App

StellaSignal is a **static frontend demo** for an omnichannel pharmacovigilance intake experience. It shows how internal safety operations and external/public reporting can feed a shared case structure with ICH-oriented completeness checks, local persistence, and simple operational dashboards.

This repository includes two main user experiences:

- **Internal workspace** for intake, case review, and dashboarding (`index.html`)
- **External portal** for public side-effect reporting through chatbot, webform, and voice flows (`portal.html`)

---

## Overview

The demo is built with plain:

- **HTML**
- **CSS**
- **JavaScript**

There is **no packaged backend** in this repository. Case data is stored in **browser local storage**, seeded from mock data on first use, and shared validation/normalization logic is handled in `data/schema.js`.

---

## Entry points

### Internal app
- File: `index.html`
- Purpose: internal pharmacovigilance operations workspace

The internal workspace contains three views:

1. **Omnichannel Intake**
2. **Standardized Case Reporting**
3. **Administrator Dashboard**

### External app
- File: `portal.html`
- Purpose: public-facing safety intake experience

The external portal supports three reporting channels:

1. **Interactive chatbot**
2. **Public webform**
3. **Voice message submission**

All three external channels normalize into the same downstream case model used by the internal workspace.

---

## Key features

### 1. Shared case normalization
The app uses a common schema layer in `data/schema.js` to:

- define ICH-oriented required fields
- detect missing minimum criteria
- normalize source channel labels
- validate age/date-of-birth input
- generate case IDs
- convert raw form input into a standardized case record

The current required fields are:

- Reporter country
- Reporter type
- Identifiable patient
- Patient age or date of birth
- Patient sex
- Identifiable reporter
- Reporter contact
- Suspect product
- Adverse event description

### 2. Internal operations workspace
The internal app (`index.html`, `app.js`, and `modules/*`) demonstrates:

- manual omnichannel intake capture
- case persistence in browser storage
- a standardized case detail/reporting view
- KPI and trend-based dashboard summaries
- demo reset to restore seeded mock data

### 3. External public intake
The external portal (`portal.html` and `modules/externalPortal.js`) demonstrates:

- guided chatbot capture with step-by-step prompts
- structured webform submission
- voice recording or file upload with transcript support
- real-time ICH completeness feedback before submission
- storage of submitted reports into the same local case dataset

### 4. Dashboard and operational signals
The administrator dashboard summarizes stored cases and highlights:

- total case volume
- serious cases
- ICH-incomplete cases
- follow-up backlog
- critical-priority cases
- omnichannel source coverage

It also generates simple corrective-action recommendations based on the current demo dataset.

---

## How the app works

### Internal flow
`app.js` creates a lightweight client-side store that:

- loads cases from local storage via `window.AppSchema.getStoredCases(...)`
- persists updates via `window.AppSchema.saveStoredCases(...)`
- notifies UI modules when cases or selection state change
- supports resetting back to the seeded mock case set

### External flow
`modules/externalPortal.js`:

- manages channel switching between chatbot, webform, and voice
- populates managed dropdown values from reference data
- validates ICH minimum criteria
- stores completed external submissions back into local storage

### Shared data sources
The demo uses:

- `data/mockCases.js` for seeded demo records
- `data/referenceData.js` for managed lists such as countries, products, and dosage forms
- `data/schema.js` for normalization and validation logic

---

## Local setup

Because this is a static frontend project, you can run it locally without a build step.

### Option 1: Open the HTML files directly
Open these files in a browser:

- `index.html` for the internal workspace
- `portal.html` for the external reporting portal

### Option 2: Run a lightweight local server
Using a local server usually gives a smoother experience for browser features.

#### Python
```bash
python -m http.server 8000
```

Then open:

- `http://localhost:8000/index.html`
- `http://localhost:8000/portal.html`

#### VS Code Live Server
If you use VS Code, you can serve the project folder with the Live Server extension.

---

## Voice and transcription support

The voice channel in the external portal supports:

- audio file upload
- browser-based recording where `MediaRecorder` is supported
- transcript generation/editing before submission

The frontend transcription client lives in:

- `data/audioService.js`

By default, it is designed to call a local endpoint:

- `http://localhost:8765/api/transcribe`

### Important notes
- transcription only works if that backend endpoint is running and compatible
- browser audio preview depends on codec and browser support
- microphone recording depends on browser support for `MediaRecorder`
- this repository does **not** package a production transcription backend

---

## Data and persistence

This demo stores case records in **browser local storage** under a shared client-side storage key.

Implications:

- data is local to the browser being used
- there is no shared database
- records entered on one machine/browser are not automatically visible elsewhere
- resetting demo data restores the seeded mock records

---

## Project structure

```text
.
├── index.html                # Internal StellaSignal workspace
├── portal.html               # External StellaSignal Connect portal
├── app.js                    # Internal app shell, navigation, and local store
├── styles.css                # Shared styling across both experiences
├── data/
│   ├── schema.js             # Case normalization, validation, storage helpers
│   ├── referenceData.js      # Managed dropdown/reference values
│   ├── mockCases.js          # Seed demo cases
│   ├── audioService.js       # Frontend transcription client
│   ├── mockAudioService.js   # Mock/alternate audio helper
│   ├── Recording.m4a         # Example audio asset
│   └── SideEffects.png       # External portal image asset
└── modules/
    ├── intake.js             # Internal intake workflow
    ├── cases.js              # Standardized case reporting/detail view
    ├── dashboard.js          # Dashboard KPIs, trends, and actions
    └── externalPortal.js     # Chatbot, webform, and voice portal behavior
```

---

## Module responsibilities

### `app.js`
- initializes the internal application
- manages navigation between internal views
- maintains the client-side case store

### `modules/intake.js`
- handles internal intake form behavior
- updates ICH completeness state during entry
- supports managed dropdown population and validation

### `modules/cases.js`
- renders case lists and detailed case views
- supports filtering and review of standardized records

### `modules/dashboard.js`
- calculates KPI summaries
- renders trend visualizations
- produces suggested corrective-action cards

### `modules/externalPortal.js`
- manages the public reporting portal
- supports chatbot, webform, and voice workflows
- saves external submissions into the shared case store

---

## Limitations

This repository is a **demo/prototype**, not a production-ready application.

Current limitations include:

- no authentication or authorization
- no backend database or API layer for case storage
- no audit trail
- no production deployment configuration
- no formal automated test suite in the repository
- browser-dependent voice recording support
- transcription depends on a separately running local endpoint

---

## Suggested next steps

If this demo is extended beyond hackathon/prototype use, likely next steps would be:

1. add a real backend persistence layer
2. formalize the API contract for transcription and case intake
3. add authentication and role-based access control
4. introduce automated tests
5. separate demo seed data from runtime persistence
6. document deployment and environment configuration

---

## Quick start for new contributors

If you are new to the repo, start here:

1. `portal.html`
2. `modules/externalPortal.js`
3. `data/schema.js`
4. `index.html`
5. `app.js`

This gives you the clearest path through the public intake flows, shared case logic, and then the internal workspace.
