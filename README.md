# StellaSignal Demo Web App

This repository contains a frontend demo for **StellaSignal**, a pharmacovigilance-inspired safety intake experience. It includes:

- an internal operations workspace (`index.html`)
- an external/public reporting portal (`portal.html`)
- shared reference data, schema logic, and UI modules

The project is currently a **static HTML/CSS/JavaScript demo** with local browser storage for case persistence.

---

## 1. What this demo includes

### Internal experience
Open **`index.html`** to access the internal StellaSignal workspace, including:

- omnichannel intake
- standardized case reporting
- administrator dashboard views

### External/public experience
Open **`portal.html`** to access StellaSignal Connect, including 3 external intake channels:

- **Guided chatbot**
- **Structured webform**
- **Voice message submission**

All channels normalize into the same case structure through the shared schema logic in `data/schema.js`.

---

## 2. How to run the app locally

Because this is a static frontend demo, the simplest way to run it is:

1. Open the project folder locally.
2. Open **`index.html`** in a browser for the internal app.
3. Open **`portal.html`** in a browser for the external reporting portal.

### Recommended
For the smoothest browser behavior, use a lightweight local web server rather than double-clicking HTML files directly.

Examples:

#### Python
```bash
python -m http.server 8000
```

Then open:
- `http://localhost:8000/index.html`
- `http://localhost:8000/portal.html`

#### VS Code Live Server
If you use VS Code, you can also run the folder with Live Server.

---

## 3. Project structure

```text
.
├── index.html                # Internal StellaSignal experience
├── portal.html               # External/public reporting portal
├── styles.css                # Shared styling
├── app.js                    # Internal app shell and navigation state
├── data/
│   ├── schema.js             # Case normalization, validation, ICH completeness logic
│   ├── referenceData.js      # Dropdown/reference values
│   ├── mockCases.js          # Demo case data / local storage seed
│   ├── audioService.js       # Frontend transcription client
│   ├── mockAudioService.js   # Legacy/mock audio helper (not the primary current path)
│   ├── Recording.m4a         # Example audio asset
│   └── SideEffects.png       # Portal visual asset
└── modules/
    ├── intake.js             # Internal intake workflow
    ├── cases.js              # Internal standardized case view
    ├── dashboard.js          # Internal dashboard logic
    └── externalPortal.js     # Portal chatbot, webform, and voice channel behavior
```

---

## 4. Key application behavior

### Internal workspace (`index.html`)
The internal workspace is designed to demonstrate:

- intake capture across channels
- case normalization into a standard structure
- case review
- dashboard visibility for trends and operations

### External portal (`portal.html`)
The public portal is designed to demonstrate three submission channels:

#### 1. Chatbot
- step-by-step safety intake
- mandatory-field guidance
- progressive collection of reporter, patient, product, and event details

#### 2. Webform
- structured submission journey
- required/optional field validation
- readiness monitoring for ICH completeness

#### 3. Voice submission
- upload audio file
- optionally record audio in browser (browser support dependent)
- generate or edit transcript text
- confirm structured safety fields before submission

---

## 5. Data and persistence

This demo currently uses:

- **browser local storage** for saved case records
- **mock/demo seed data** from `data/mockCases.js`

Notes:

- resetting demo data restores the seeded cases
- submitted records are stored locally in the browser, not in a shared backend database
- data entered by one person is not automatically shared with other users

---

## 6. Voice and transcription notes

The current frontend includes a transcription client in:

- `data/audioService.js`

This client is designed to send audio to a local transcription endpoint:

- default endpoint: `http://localhost:8765/api/transcribe`

### Current limitations
- the frontend can select general audio types using `accept="audio/*"`
- successful transcription depends on the backend endpoint being available
- browser audio preview support depends on file type and codec support
- microphone recording depends on browser support for `MediaRecorder`
- there is no production-grade backend, authentication, or secure file storage in this demo

### M4A support
M4A files are intended to work on the frontend as long as:

- the browser recognizes the file as audio
- the audio codec is supported for preview/playback
- the backend transcription endpoint accepts the uploaded MIME/container

---

## 7. Important demo limitations

This repository is a **demo/prototype**, not a production-ready application.

Known limitations include:

- no real backend persistence layer
- no authentication or authorization
- no access control
- no audit trail
- no production deployment configuration
- no formal test suite in the current repo
- browser-dependent voice recording support
- transcription relies on a local endpoint and is not fully packaged in this repository

---

## 8. Suggested team handover notes

When sharing this repo with the team, it may help to explain the ownership areas like this:

- **HTML/CSS:** page layout, content structure, styling
- **`app.js`:** internal app shell/navigation
- **`modules/externalPortal.js`:** external portal interaction logic
- **`data/schema.js`:** core validation and case normalization rules
- **`data/referenceData.js`:** managed lists for countries/products/dosage forms

Recommended next steps for the team:

1. decide whether the next iteration remains a demo or becomes a deployable app
2. replace mock/local persistence with a backend service if needed
3. formalize the transcription backend contract
4. add a `.gitignore`, tests, and environment-specific configuration
5. document deployment and local setup in more detail if the app evolves further

---

## 9. Recommended sharing approach

For team collaboration, use a Git repository such as:

- Azure DevOps Repos
- GitHub
- GitLab

Recommended approach:

1. commit the full project folder to a shared repo
2. keep this `README.md` in the root
3. share the repo URL with the team
4. use pull requests or branches for updates

For non-technical reviewers, you can also share a zipped copy or a Teams/SharePoint link, but Git should remain the source of truth for code changes.

---

## 10. Entry points summary

- **Internal app:** `index.html`
- **External portal:** `portal.html`

If you are new to the repo, start with:

1. `portal.html`
2. `modules/externalPortal.js`
3. `data/schema.js`
4. `index.html`
5. `app.js`
