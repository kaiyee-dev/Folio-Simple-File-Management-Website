# Folio Notes

Live site: https://folio-kaiyee-notes.botanicalheather8.chatgpt.site  
Source: https://github.com/kaiyee-dev/Folio-Simple-File-Management-Website

Demo video: [Folio walkthrough (MP4, 35 seconds)](demo/Folio-Demo.mp4). Recorded against a disposable local Express and SQLite database.

A responsive file manager built with Vue 3, Express 5, and SQLite. Create documents, boards, folders, and spreadsheets; edit or delete them with confirmation. Note rows can also be swiped left to open the delete confirmation. The editor supports real microphone recordings, saved with each file alongside its title and content. The interface supports light and dark modes and English and Chinese, with preferences saved in browser storage.

The editorial layout takes inspiration from the [CNSL404 portfolio](https://www.cnsl404.com/#work): oversized type, soft graphic lettering, generous spacing, and fine rules. The Folio mark stands on a clear field; its heat effect renders at the displayed size for a smoother desktop result. The workspace heading uses one heavy typeface throughout. The compact contact footer displays the creator, email, GitHub, and copyright notice on a silver or charcoal surface that follows the selected theme. Motion respects the browser's reduced-motion preference.

The compact floating navigation uses the layout rhythm of [Kage's Clarity navigation reference](https://kage.design/component/clarity-navigation). Its transparent resting state and faint glass surface on scroll take cues from [cries.dev](https://www.cries.dev/), while keeping Folio's own brand, note links, and create action. On narrow screens, a compact single-row navigation keeps the workspace, theme, language, and create controls visible.

The heat wordmark, create menu, and voice recorder are Vue ports of supplied [Bencho components](https://bencho.dev/licence) (MIT). The recorder uses the browser's MediaRecorder API to capture actual audio; the supplied example only simulated recording. The day–night switch and animated delete dialog are Vue ports of [Lucian examples](https://lucianlabs.dev/uxui-prompt/) (MIT). Earlier experiments with eye tracking, a histogram, and cursor reveal remain in the component source but are no longer mounted in the page. Their license comments remain in the component files. The project uses Vue, so React-only dependencies from the examples are not installed.

## Copyright

Copyright © 2026 KAIYEE. All rights reserved for the original Folio material. See [LICENSE](LICENSE) for the proprietary source notice and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the adapted MIT components. The third-party notices and licenses remain in effect for those components.

## GitHub sync

This checkout pushes each new `main` commit to the GitHub repository through the tracked `.githooks/post-commit` hook. Activate it in a fresh clone with `git config core.hooksPath .githooks`. The hook never force-pushes; if GitHub has newer commits or a connection fails, the local commit remains intact and `git push origin main` can be retried after resolving the issue. Uncommitted file edits are not uploaded.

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

POST and PUT accept JSON with `title` and `content` strings, `kind` (`document`, `board`, `folder`, `spreadsheet`), optional `folderId`, and optional `audioData` as an audio data URL. The title is required and limited to 120 characters; content is limited to 20,000 characters; encoded audio is limited to 750,000 characters. Boards store a JSON card list, and spreadsheets store a JSON cell grid in `content`. The API still returns `openCount` and `editCount`, though the activity chart is no longer shown. Deleting a folder moves its children to the root. Errors return JSON with an `error` message.

## Tests

```bash
pnpm test
pnpm build
```

The tests exercise Express CRUD and validation, file-backed SQLite persistence, and the hosted Worker's matching CRUD contract.

## Docker and deployment

```bash
docker build -t folio-notes .
docker run -p 3000:3000 -v folio-data:/app/data folio-notes
```

For Railway or another container host, deploy the Dockerfile and attach a persistent volume at `/app/data`. The app listens on `PORT` and stores the database at `/app/data/notes.sqlite` in the image. A writable persistent volume is necessary for notes to survive redeployments.

The published Sites build uses the same Vue interface and REST endpoints with Cloudflare D1, a hosted SQLite database. `worker/handler.js` is its API adapter; the local and Docker setup use Express with a SQLite file. Sites cannot run the Express process, so the published deployment differs from the requested Express backend; use the Dockerfile on a Node host with persistent storage if the deployed stack must be Express. The hosted site has one shared file collection for its permitted visitors.

## Development Process

AI assisted with implementation ideas. I reviewed and adjusted the output before including it:

1. **Prompt:** “Adapt oversized typography and halftone motion to a responsive file workspace.” **Output:** An oversized introduction, dot field, silver heading, and portfolio-like closing. **Modified and verified:** I kept the dot field, changed the Thoughts heading to a consistent heavy typeface, and reduced the ending to contact details and copyright. **Why:** The note workflow reads more clearly with a simpler heading and footer.
2. **Prompt:** “Port these supplied Bencho Voice note and Create menu examples into Folio.” **Output:** A liquid menu and a waveform recorder concept. **Modified and verified:** I connected the menu to working document, board, folder, and spreadsheet editors, and replaced the simulated voice example with a MediaRecorder-backed clip saved through the API. **Why:** The user requested recordings that can be played and saved with a note.
3. **Prompt:** “Use a rebinning histogram to show file activity.” **Output:** A chart based on file open and edit counts. **Modified and verified:** I used real API counters, then removed the chart from the page while keeping the counters in the API. **Why:** The final layout ends after the editor and contact information.

The design uses custom CSS. It does not require Tailwind, Vuetify, Figma, or animation packages.
