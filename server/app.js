import express from 'express'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const maxTitle = 120
const maxContent = 20000
const kinds = new Set(['document', 'board', 'folder', 'spreadsheet'])
const maxAudio = 750000
const fields = 'id, title, content, kind, folder_id AS folderId, edit_count AS editCount, open_count AS openCount, audio_data AS audioData, created_at AS createdAt, updated_at AS updatedAt'
const listFields = 'id, title, content, kind, folder_id AS folderId, edit_count AS editCount, open_count AS openCount, audio_data IS NOT NULL AS hasAudio, created_at AS createdAt, updated_at AS updatedAt'

export function createApp({ dbPath = path.resolve('data/notes.sqlite'), staticDir = path.resolve('dist') } = {}) {
  if (dbPath !== ':memory:') mkdirSync(path.dirname(dbPath), { recursive: true })
  const db = new DatabaseSync(dbPath)
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `)
  const columns = new Set(db.prepare('PRAGMA table_info(notes)').all().map(column => column.name))
  for (const [name, definition] of Object.entries({
    kind: "TEXT NOT NULL DEFAULT 'document'",
    folder_id: 'INTEGER DEFAULT NULL',
    edit_count: 'INTEGER NOT NULL DEFAULT 0',
    open_count: 'INTEGER NOT NULL DEFAULT 0',
    audio_data: 'TEXT DEFAULT NULL'
  })) if (!columns.has(name)) db.exec(`ALTER TABLE notes ADD COLUMN ${name} ${definition}`)

  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '1mb' }))

  const getNote = db.prepare(`SELECT ${fields} FROM notes WHERE id = ?`)
  const listNotes = db.prepare(`SELECT ${listFields} FROM notes ORDER BY updated_at DESC, id DESC`)

  function validId(req, res, next) {
    const id = Number(req.params.id)
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid note ID.' })
    req.noteId = id
    next()
  }

  function validateNote(body) {
    if (!body || typeof body.title !== 'string' || typeof body.content !== 'string') return 'Title and content must be text.'
    const title = body.title.trim()
    if (!title) return 'Please enter a title.'
    if (title.length > maxTitle) return `Title must be ${maxTitle} characters or fewer.`
    if (body.content.length > maxContent) return `Content must be ${maxContent} characters or fewer.`
    if (!kinds.has(body.kind ?? 'document')) return 'Invalid file type.'
    if (body.folderId != null && (!Number.isSafeInteger(body.folderId) || body.folderId < 1)) return 'Invalid folder ID.'
    if (body.audioData != null && (typeof body.audioData !== 'string' || body.audioData.length > maxAudio || !/^data:audio\/[\w.+-]+(?:;codecs=[\w.+-]+)?;base64,[A-Za-z0-9+/=]+$/.test(body.audioData))) return 'Invalid audio recording.'
    return null
  }
  function validFolder(folderId, selfId) {
    if (folderId == null) return true
    if (folderId === selfId) return false
    return db.prepare("SELECT 1 FROM notes WHERE id = ? AND kind = 'folder'").get(folderId) != null
  }

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.get('/api/notes', (_req, res) => res.json(listNotes.all()))
  app.get('/api/notes/:id', validId, (req, res) => {
    const note = getNote.get(req.noteId)
    if (!note) return res.status(404).json({ error: 'Note not found.' })
    res.json(note)
  })
  app.post('/api/notes', (req, res) => {
    const error = validateNote(req.body)
    if (error) return res.status(400).json({ error })
    if (!validFolder(req.body.folderId)) return res.status(400).json({ error: 'Invalid folder ID.' })
    const result = db.prepare('INSERT INTO notes (title, content, kind, folder_id, audio_data) VALUES (?, ?, ?, ?, ?)').run(req.body.title.trim(), req.body.content, req.body.kind ?? 'document', req.body.folderId ?? null, req.body.audioData ?? null)
    res.status(201).json(getNote.get(result.lastInsertRowid))
  })
  app.put('/api/notes/:id', validId, (req, res) => {
    const error = validateNote(req.body)
    if (error) return res.status(400).json({ error })
    if (!getNote.get(req.noteId)) return res.status(404).json({ error: 'Note not found.' })
    if (!validFolder(req.body.folderId, req.noteId)) return res.status(400).json({ error: 'Invalid folder ID.' })
    db.prepare("UPDATE notes SET title = ?, content = ?, kind = ?, folder_id = ?, audio_data = ?, edit_count = edit_count + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?")
      .run(req.body.title.trim(), req.body.content, req.body.kind ?? 'document', req.body.folderId ?? null, req.body.audioData ?? null, req.noteId)
    res.json(getNote.get(req.noteId))
  })
  app.post('/api/notes/:id/open', validId, (req, res) => {
    const result = db.prepare('UPDATE notes SET open_count = open_count + 1 WHERE id = ?').run(req.noteId)
    if (!result.changes) return res.status(404).json({ error: 'Note not found.' })
    res.json(getNote.get(req.noteId))
  })
  app.delete('/api/notes/:id', validId, (req, res) => {
    db.prepare('UPDATE notes SET folder_id = NULL WHERE folder_id = ?').run(req.noteId)
    const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.noteId)
    if (!result.changes) return res.status(404).json({ error: 'Note not found.' })
    res.status(204).end()
  })

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }))
  app.use(express.static(staticDir))
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(staticDir, 'index.html')))
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' })
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' })
    console.error(err)
    res.status(500).json({ error: 'Something went wrong.' })
  })

  return { app, db }
}
