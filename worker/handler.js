const fields = 'id, title, content, kind, folder_id AS folderId, edit_count AS editCount, open_count AS openCount, audio_data AS audioData, created_at AS createdAt, updated_at AS updatedAt'
const listFields = 'id, title, content, kind, folder_id AS folderId, edit_count AS editCount, open_count AS openCount, audio_data IS NOT NULL AS hasAudio, created_at AS createdAt, updated_at AS updatedAt'
const selectNote = `SELECT ${fields} FROM notes WHERE id = ?`
const kinds = new Set(['document', 'board', 'folder', 'spreadsheet'])
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
const bad = (message, status = 400) => json({ error: message }, status)

function validate(body) {
  if (!body || typeof body.title !== 'string' || typeof body.content !== 'string') return 'Title and content must be text.'
  if (!body.title.trim()) return 'Please enter a title.'
  if (body.title.trim().length > 120) return 'Title must be 120 characters or fewer.'
  if (body.content.length > 20000) return 'Content must be 20000 characters or fewer.'
  if (!kinds.has(body.kind ?? 'document')) return 'Invalid file type.'
  if (body.folderId != null && (!Number.isSafeInteger(body.folderId) || body.folderId < 1)) return 'Invalid folder ID.'
  if (body.audioData != null && (typeof body.audioData !== 'string' || body.audioData.length > 750000 || !/^data:audio\/[\w.+-]+(?:;codecs=[\w.+-]+)?;base64,[A-Za-z0-9+/=]+$/.test(body.audioData))) return 'Invalid audio recording.'
  return null
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname
    if (!path.startsWith('/api/')) {
      const asset = assets[path === '/' ? '/' : path]
      if (asset) return new Response(asset.body, { headers: { 'Content-Type': asset.type, 'Cache-Control': path === '/' ? 'no-cache' : 'public, max-age=31536000, immutable' } })
      if (path.includes('.')) return new Response('Not found', { status: 404 })
      return new Response(assets['/'].body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    }
    if (path === '/api/health' && request.method === 'GET') return json({ ok: true })
    if (path === '/api/notes' && request.method === 'GET') {
      const result = await env.DB.prepare(`SELECT ${listFields} FROM notes ORDER BY updated_at DESC, id DESC`).all()
      return json(result.results)
    }
    const match = path.match(/^\/api\/notes\/(\d+)$/)
    const id = match && Number(match[1])
    if (path.startsWith('/api/notes/') && !path.endsWith('/open') && (!id || !Number.isSafeInteger(id))) return bad('Invalid note ID.')
    if (match && request.method === 'GET') {
      const note = await env.DB.prepare(selectNote).bind(id).first()
      return note ? json(note) : bad('Note not found.', 404)
    }
    const openMatch = path.match(/^\/api\/notes\/(\d+)\/open$/)
    if (openMatch && request.method === 'POST') {
      const openId = Number(openMatch[1])
      if (!Number.isSafeInteger(openId) || openId < 1) return bad('Invalid note ID.')
      const result = await env.DB.prepare('UPDATE notes SET open_count = open_count + 1 WHERE id = ?').bind(openId).run()
      return result.meta.changes ? json(await env.DB.prepare(selectNote).bind(openId).first()) : bad('Note not found.', 404)
    }
    if (match && request.method === 'DELETE') {
      await env.DB.prepare('UPDATE notes SET folder_id = NULL WHERE folder_id = ?').bind(id).run()
      const result = await env.DB.prepare('DELETE FROM notes WHERE id = ?').bind(id).run()
      return result.meta.changes ? new Response(null, { status: 204 }) : bad('Note not found.', 404)
    }
    if ((path === '/api/notes' && request.method === 'POST') || (match && request.method === 'PUT')) {
      let body
      try { body = await request.json() } catch { return bad('Invalid JSON.') }
      const error = validate(body)
      if (error) return bad(error)
      if (body.folderId != null) {
        if (body.folderId === id) return bad('Invalid folder ID.')
        const folder = await env.DB.prepare("SELECT id FROM notes WHERE id = ? AND kind = 'folder'").bind(body.folderId).first()
        if (!folder) return bad('Invalid folder ID.')
      }
      if (request.method === 'PUT') {
        const existing = await env.DB.prepare(selectNote).bind(id).first()
        if (!existing) return bad('Note not found.', 404)
        await env.DB.prepare("UPDATE notes SET title = ?, content = ?, kind = ?, folder_id = ?, audio_data = ?, edit_count = edit_count + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").bind(body.title.trim(), body.content, body.kind ?? 'document', body.folderId ?? null, body.audioData ?? null, id).run()
        return json(await env.DB.prepare(selectNote).bind(id).first())
      }
      const result = await env.DB.prepare('INSERT INTO notes (title, content, kind, folder_id, audio_data) VALUES (?, ?, ?, ?, ?)').bind(body.title.trim(), body.content, body.kind ?? 'document', body.folderId ?? null, body.audioData ?? null).run()
      return json(await env.DB.prepare(selectNote).bind(result.meta.last_row_id).first(), 201)
    }
    return bad('Endpoint not found.', 404)
  }
}
