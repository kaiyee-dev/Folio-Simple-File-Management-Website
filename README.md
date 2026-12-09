# Folio Notes

Live site: https://folio-kaiyee-notes.botanicalheather8.chatgpt.site  
Source: https://github.com/kaiyee-dev/Folio-Simple-File-Management-Website

A responsive file manager built with Vue 3, Express 5, and SQLite. Create documents, boards, folders, and spreadsheets; edit or delete them with confirmation. Record real microphone audio and save it with a file. The interface supports light and dark modes and English and Chinese, with preferences saved in browser storage.

The editorial layout takes inspiration from the [CNSL404 portfolio](https://www.cnsl404.com/#work): oversized type, soft graphic lettering, generous spacing, fine rules, and a work-gallery rhythm. The Folio mark stands on a clear field; its heat effect renders at the displayed size for a smoother desktop result. A large, centered workspace heading uses silver chrome and scroll lighting, with an eye-tracking square beside its supporting copy. The closing section flows into a circular dot transition that echoes the hero's lower dot field. Motion respects the browser's reduced-motion preference.

The compact floating navigation uses the layout rhythm of [Kage's Clarity navigation reference](https://kage.design/component/clarity-navigation). Its transparent resting state and faint glass surface on scroll take cues from [cries.dev](https://www.cries.dev/), while keeping Folio's own brand, note links, and create action. On narrow screens, a compact single-row navigation keeps the workspace, theme, language, and create controls visible.

The heat wordmark, create menu, eye tracker, and voice UI are Vue ports of supplied [Bencho components](https://bencho.dev/licence) (MIT). The voice example was only a visual concept, so this implementation uses `getUserMedia`, `MediaRecorder`, real amplitude samples, and persistent audio. The day–night switch, animated delete dialog, histogram, and cursor reveal are Vue ports of [Lucian examples](https://lucianlabs.dev/uxui-prompt/) (MIT). Their license comments remain in the component files. The project uses Vue, so React-only dependencies from the examples are not installed.

## GitHub sync

This checkout pushes each new `main` commit to the private GitHub repository through the tracked `.githooks/post-commit` hook. Activate it in a fresh clone with `git config core.hooksPath .githooks`. The hook never force-pushes; if GitHub has newer commits or a connection fails, the local commit remains intact and `git push origin main` can be retried after resolving the issue. Uncommitted file edits are not uploaded.

The new Sites project ID is tracked in `.openai/hosting.json`, so the hosted source and GitHub checkout identify the same deployment. A GitHub commit does not by itself publish a new Sites version; deployment is a separate step.


## Run locally

Requires Node.js 24 or newer and pnpm.

```bash
pnpm install
pnpm dev:api
```

In a second terminal:

```bash
pnpm dev
```

Open `http://localhost:5173`. Vite forwards `/api` requests to Express on port 3000.

For a single production process:

```bash
pnpm build
pnpm start
```

Open `http://localhost:3000`. Notes are stored at `data/notes.sqlite` by default. Set `DB_PATH` to a writable persistent path to change this. Set `PORT` for the server port.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/notes` | List notes, newest updated first |
| GET | `/api/notes/:id` | Get a note |
| POST | `/api/notes/:id/open` | Record a file open and return the updated file |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/health` | Health check |

POST and PUT accept JSON with `title` and `content` strings, `kind` (`document`, `board`, `folder`, `spreadsheet`), optional `folderId`, and optional `audioData` as an audio data URL. The title is required and limited to 120 characters; content is limited to 20,000 characters; encoded audio is limited to 750,000 characters. Boards store a JSON card list, and spreadsheets store a JSON cell grid in `content`. The API returns persistent `openCount` and `editCount`; the histogram groups those real counts per file. Deleting a folder moves its children to the root. Errors return JSON with an `error` message.

## Tests

```bash
pnpm test
pnpm build
```

The tests exercise Express CRUD and validation, file-backed SQLite persistence, and the hosted Worker's matching CRUD contract. Microphone recording requires a secure origin (HTTPS or localhost) and permission from the browser. The app supports clips up to 30 seconds; recording is saved when the file itself is saved.

## Docker and deployment

```bash
docker build -t folio-notes .
docker run -p 3000:3000 -v folio-data:/app/data folio-notes
```

For Railway or another container host, deploy the Dockerfile and attach a persistent volume at `/app/data`. The app listens on `PORT` and stores the database at `/app/data/notes.sqlite` in the image. A writable persistent volume is necessary for notes to survive redeployments.

The published Sites build uses the same Vue interface and REST endpoints with Cloudflare D1, a hosted SQLite database. `worker/handler.js` is its API adapter; the local and Docker setup use Express with a SQLite file. Sites cannot run the Express process, so the published deployment differs from the requested Express backend; use the Dockerfile on a Node host with persistent storage if the deployed stack must be Express. The hosted site has one shared file collection for its permitted visitors.

## Development Process

AI assisted with implementation ideas. I reviewed and adjusted the output before including it:

1. **Prompt:** “Adapt oversized typography and halftone motion to a responsive file workspace.” **Output:** An oversized introduction, dot field, silver heading, and portfolio-like closing. **Modified and verified:** I retained the note editor and list as the primary actions and rewrote the effects in Vue/CSS/canvas. **Why:** The portfolio reference's rhythm needed to support file management rather than copy its content.
2. **Prompt:** “Port these supplied Bencho Voice note and Create menu examples into Folio.” **Output:** A liquid menu and a waveform recorder concept. **Modified and verified:** I kept the menu's four choices, connected them to actual document/board/folder/spreadsheet editors, and replaced the voice demo's simulated speech with `MediaRecorder` audio persisted in SQLite/D1. **Why:** The example explicitly did not record audio, while the requested feature must save a real clip.
3. **Prompt:** “Use a rebinning histogram to show file activity.” **Output:** A 4/8/12-bin chart with a busiest-range label. **Modified and verified:** I removed its sample response times, added persistent open/edit counters to the API, and fed the chart those counts. **Why:** A dashboard should describe actual files and actions.

The design uses custom CSS. It does not require Tailwind, Vuetify, Figma, or animation packages.
