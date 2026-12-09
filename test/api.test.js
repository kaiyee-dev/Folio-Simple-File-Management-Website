import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import path from 'node:path'
import { createApp } from '../server/app.js'

test('notes API creates, lists, reads, updates, validates and deletes notes', async () => {
  const { app, db } = createApp({ dbPath: ':memory:' })
  const server = createServer(app)
  await new Promise(resolve => server.listen(0, resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const request = async (path, options) => {
    const response = await fetch(`${base}${path}`, options)
    return { status: response.status, body: response.status === 204 ? null : await response.json() }
  }
  const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  try {
    assert.deepEqual((await request('/api/notes')).body, [])
    assert.equal((await request('/api/notes', json('POST', { title: ' ', content: 'x' }))).status, 400)
    const created = await request('/api/notes', json('POST', { title: ' First ', content: 'A thought' }))
    assert.equal(created.status, 201)
    assert.equal(created.body.title, 'First')
    const id = created.body.id
    assert.equal(created.body.kind, 'document')
    assert.equal((await request(`/api/notes/${id}/open`, { method: 'POST' })).body.openCount, 1)
    assert.equal((await request('/api/notes')).body.length, 1)
    assert.equal((await request(`/api/notes/${id}`)).body.content, 'A thought')
    const updated = await request(`/api/notes/${id}`, json('PUT', { title: 'Revised', content: 'More detail' }))
    assert.equal(updated.body.title, 'Revised')
    assert.equal(updated.body.content, 'More detail')
    assert.equal(updated.body.editCount, 1)
    const folder = await request('/api/notes', json('POST', { title: 'Folder', content: '', kind: 'folder' }))
    assert.equal(folder.body.kind, 'folder')
    const audio = 'data:audio/webm;codecs=opus;base64,AAAA'
    const board = await request('/api/notes', json('POST', { title: 'Board', content: '["Card"]', kind: 'board', folderId: folder.body.id, audioData: audio }))
    assert.equal(board.status, 201)
    assert.equal(board.body.audioData, audio)
    const listedBoard = (await request('/api/notes')).body.find(note => note.id === board.body.id)
    assert.equal(listedBoard.hasAudio, 1)
    assert.equal('audioData' in listedBoard, false)
    assert.equal((await request('/api/notes', json('POST', { title: 'Bad', content: '', kind: 'wrong' }))).status, 400)
    assert.equal((await request('/api/notes/nope')).status, 400)
    assert.equal((await request('/api/notes/999')).status, 404)
    assert.equal((await request(`/api/notes/${id}`, { method: 'DELETE' })).status, 204)
    assert.equal((await request(`/api/notes/${id}`, { method: 'DELETE' })).status, 404)
    assert.equal((await request(`/api/notes/${folder.body.id}`, { method: 'DELETE' })).status, 204)
    assert.equal((await request(`/api/notes/${board.body.id}`)).body.folderId, null)
    assert.equal((await request(`/api/notes/${board.body.id}`, { method: 'DELETE' })).status, 204)
    assert.deepEqual((await request('/api/notes')).body, [])
  } finally {
    await new Promise(resolve => server.close(resolve))
    db.close()
  }
})

test('SQLite notes persist after the app is reopened', () => {
  const dbPath = path.resolve('test/.tmp-persistence.sqlite')
  const first = createApp({ dbPath })
  first.db.exec('DELETE FROM notes')
  first.db.prepare('INSERT INTO notes (title, content) VALUES (?, ?)').run('Persistent', 'Saved on disk')
  first.db.close()
  const second = createApp({ dbPath })
  try {
    const note = second.db.prepare('SELECT title, content FROM notes').get()
    assert.equal(note.title, 'Persistent')
    assert.equal(note.content, 'Saved on disk')
  } finally {
    second.db.close()
  }
})
