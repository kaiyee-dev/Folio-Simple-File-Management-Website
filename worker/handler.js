const selectNote = 'SELECT id, title, content, created_at AS createdAt, updated_at AS updatedAt FROM notes WHERE id = ?'
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
const bad = (message, status = 400) => json({ error: message }, status)

function validate(body) {
  if (!body || typeof body.title !== 'string' || typeof body.content !== 'string') return 'Title and content must be text.'
  if (!body.title.trim()) return 'Please enter a title.'
  if (body.title.trim().length > 120) return 'Title must be 120 characters or fewer.'
  if (body.content.length > 20000) return 'Content must be 20000 characters or fewer.'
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
      const result = await env.DB.prepare('SELECT id, title, content, created_at AS createdAt, updated_at AS updatedAt FROM notes ORDER BY updated_at DESC, id DESC').all()
      return json(result.results)
    }
    const match = path.match(/^\/api\/notes\/(\d+)$/)
    const id = match && Number(match[1])
    if (path.startsWith('/api/notes/') && (!id || !Number.isSafeInteger(id))) return bad('Invalid note ID.')
    if (match && request.method === 'GET') {
      const note = await env.DB.prepare(selectNote).bind(id).first()
      return note ? json(note) : bad('Note not found.', 404)
    }
    if (match && request.method === 'DELETE') {
      const result = await env.DB.prepare('DELETE FROM notes WHERE id = ?').bind(id).run()
      return result.meta.changes ? new Response(null, { status: 204 }) : bad('Note not found.', 404)
    }
    if ((path === '/api/notes' && request.method === 'POST') || (match && request.method === 'PUT')) {
      let body
      try { body = await request.json() } catch { return bad('Invalid JSON.') }
      const error = validate(body)
      if (error) return bad(error)
      if (request.method === 'PUT') {
        const existing = await env.DB.prepare(selectNote).bind(id).first()
        if (!existing) return bad('Note not found.', 404)
        await env.DB.prepare("UPDATE notes SET title = ?, content = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").bind(body.title.trim(), body.content, id).run()
        return json(await env.DB.prepare(selectNote).bind(id).first())
      }
      const result = await env.DB.prepare('INSERT INTO notes (title, content) VALUES (?, ?)').bind(body.title.trim(), body.content).run()
      return json(await env.DB.prepare(selectNote).bind(result.meta.last_row_id).first(), 201)
    }
    return bad('Endpoint not found.', 404)
  }
}
