# Folio Notes

A responsive note manager built with Vue 3, Express 5, and SQLite. Notes have a title and content and can be created, searched, edited, and deleted with confirmation. The interface supports light and dark modes and English and Chinese, with preferences saved in browser storage.

The editorial layout takes inspiration from the [CNSL404 portfolio](https://www.cnsl404.com/#work): oversized type, soft graphic lettering, generous spacing, fine rules, and a work-gallery rhythm. The hero places the Folio mark over a responsive dot field; the workspace heading uses a silver chrome treatment while retaining progressive scroll lighting. The navigation contracts into a liquid pill on scroll; staged reveals, large particles that move only with scrolling, and note hover feedback carry that motion language into the workspace. A full-width closing section contains a create-note action and the creator's email and GitHub link, followed by a pixel transition and oversized Folio footer. Motion respects the browser's reduced-motion preference.

The compact floating navigation uses the layout rhythm of [Kage's Clarity navigation reference](https://kage.design/component/clarity-navigation). Its transparent resting state and faint glass surface on scroll take cues from [cries.dev](https://www.cries.dev/), while keeping Folio's own brand, note links, and create action. On narrow screens, a compact single-row navigation keeps the theme, language, and create controls visible; the workspace link also appears when room permits.

The Folio heat-map wordmark (used in both the header and hero) is a Vue port inspired by a [Bencho component](https://bencho.dev/licence) (MIT). It rests in soft grey and reveals a silver field near the pointer. The day–night switch and animated delete dialog are Vue ports of [Lucian #447](https://lucianlabs.dev/uxui-prompt/#447) and [Lucian #436](https://lucianlabs.dev/uxui-prompt/#436) (MIT). Their license comments remain in the component files. No React or `lucide-react` dependency is needed in this Vue app.

## GitHub sync

This checkout pushes each new `main` commit to the private GitHub repository through the tracked `.githooks/post-commit` hook. Activate it in a fresh clone with `git config core.hooksPath .githooks`. The hook never force-pushes; if GitHub has newer commits or a connection fails, the local commit remains intact and `git push origin main` can be retried after resolving the issue. Uncommitted file edits are not uploaded.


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
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/health` | Health check |

POST and PUT accept JSON with `title` and `content` strings. The title is required and limited to 120 characters; content is limited to 20,000 characters. Errors return JSON with an `error` message.

## Tests

```bash
pnpm test
pnpm build
```

The tests exercise Express CRUD and validation, file-backed SQLite persistence, and the hosted Worker's matching CRUD contract. The UI is also checked in the published browser at narrow and wide widths.

## Docker and deployment

```bash
docker build -t folio-notes .
docker run -p 3000:3000 -v folio-data:/app/data folio-notes
```

For Railway or another container host, deploy the Dockerfile and attach a persistent volume at `/app/data`. The app listens on `PORT` and stores the database at `/app/data/notes.sqlite` in the image. A writable persistent volume is necessary for notes to survive redeployments.

The published Sites build uses the same Vue interface and REST endpoints with Cloudflare D1, a hosted SQLite database. `worker/handler.js` is its API adapter; the local and Docker setup use Express with a SQLite file. Sites cannot run the Express process, so the published deployment differs from the requested Express backend; use the Dockerfile on a Node host with persistent storage if the deployed stack must be Express. The hosted site currently has one shared note collection for its permitted visitors, so do not put private notes into a publicly shared deployment.

## Development Process

AI assisted with initial implementation ideas. I reviewed and adjusted the output before including it:

1. **Prompt:** “Adapt the editorial typography, halftone graphics, and open spacing of CNSL404 to a responsive notes workspace.” **Output:** A large introductory section followed by a numbered note list and focused editor. **Modified and verified:** I wrote the layout in Vue and CSS, kept the note actions visible in the workspace, and checked desktop and mobile layouts. **Why:** The reference is a portfolio, so its visual rhythm needed to serve note creation and editing.
2. **Prompt:** “Sketch REST endpoints for note CRUD using Express and SQLite.” **Output:** Route structure for list, detail, create, update, and delete. **Modified and verified:** I added strict ID and input validation, parameterized SQL, consistent errors, and an in-memory API test. **Why:** These checks prevent malformed input from reaching the database and make failures clear to users.
3. **Prompt:** “Suggest a safe delete interaction for a note app.” **Output:** A confirmation dialog with cancel and delete actions. **Modified and verified:** I wired it to the DELETE endpoint and confirmed the list updates only after a successful response. **Why:** Deleting a note is irreversible and should require a deliberate choice.
4. **Prompt:** “Reference CNSL404's scroll and interaction effects for the notes page.” **Output:** A plan for a compacting navigation bar, staged entrance, halftone motion, and list transitions. **Modified and verified:** I implemented the effects with CSS, canvas, and IntersectionObserver, made the large particles respond to scrolling without continuous animation, and checked both desktop and mobile sizes. **Why:** Motion should guide the eye without slowing down note editing.
5. **Prompt:** “Port these supplied Bencho and Lucian interaction examples into the Vue notes app.” **Output:** Component structures for a heat-map word, animated trash lid, and sky toggle. **Modified and verified:** I mapped their colors to the existing theme where appropriate, kept the source license lines, removed React-only dependencies, and checked drawing, both themes, Escape, and mobile width. **Why:** The supplied examples targeted React or plain HTML and needed Vue state and actual note data.

The design uses custom CSS. It does not require Tailwind, Vuetify, Figma, or animation packages.
