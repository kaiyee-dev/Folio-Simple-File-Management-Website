import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../worker/handler.js'

test('hosted Worker adapter supports the same CRUD contract', async () => {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../drizzle/0000_notes.sql', import.meta.url), 'utf8'))
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql)
      return {
        bind(...params) {
          return {
            first: async () => statement.get(...params) || null,
            all: async () => ({ results: statement.all(...params) }),
            run: async () => {
              const result = statement.run(...params)
              return { meta: { changes: result.changes, last_row_id: Number(result.lastInsertRowid) } }
            }
          }
        },
        all: async () => ({ results: statement.all() })
      }
    }
  }
  const request = async (path, options) => {
    const response = await worker.fetch(new Request(`https://example.test${path}`, options), { DB })
    return { status: response.status, body: response.status === 204 ? null : await response.json() }
  }
  const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  try {
    assert.deepEqual((await request('/api/notes')).body, [])
    const created = await request('/api/notes', json('POST', { title: 'Hosted', content: 'Original' }))
    assert.equal(created.status, 201)
    const id = created.body.id
    assert.equal((await request(`/api/notes/${id}`)).body.title, 'Hosted')
    assert.equal((await request(`/api/notes/${id}`, json('PUT', { title: 'Edited', content: 'Updated' }))).body.content, 'Updated')
    assert.equal((await request('/api/notes', json('POST', { title: ' ', content: '' }))).status, 400)
    assert.equal((await request(`/api/notes/${id}`, { method: 'DELETE' })).status, 204)
    assert.equal((await request(`/api/notes/${id}`)).status, 404)
  } finally {
    db.close()
  }
})
