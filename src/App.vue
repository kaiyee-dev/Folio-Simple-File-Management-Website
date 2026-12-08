<script setup>
import { computed, onMounted, ref } from 'vue'

const notes = ref([])
const selectedId = ref(null)
const title = ref('')
const content = ref('')
const search = ref('')
const status = ref('')
const error = ref('')
const loading = ref(true)
const saving = ref(false)
const showDelete = ref(false)
const view = ref('all')

const selected = computed(() => notes.value.find(note => note.id === selectedId.value))
const filteredNotes = computed(() => {
  const term = search.value.trim().toLowerCase()
  return notes.value.filter(note => {
    if (view.value === 'recent' && Date.now() - new Date(note.updatedAt).getTime() > 7 * 86400000) return false
    return !term || `${note.title} ${note.content}`.toLowerCase().includes(term)
  })
})
const wordCount = computed(() => content.value.trim() ? content.value.trim().split(/\s+/).length : 0)

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}

async function loadNotes() {
  loading.value = true
  error.value = ''
  try {
    notes.value = await api('/api/notes')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function newNote() {
  selectedId.value = null
  title.value = ''
  content.value = ''
  status.value = ''
  error.value = ''
  document.getElementById('note-title')?.focus()
}

function selectNote(note) {
  selectedId.value = note.id
  title.value = note.title
  content.value = note.content
  status.value = ''
  error.value = ''
  if (window.innerWidth < 760) document.getElementById('editor')?.scrollIntoView({ behavior: 'smooth' })
}

async function saveNote() {
  if (saving.value) return
  if (!title.value.trim()) {
    error.value = 'Please add a title before saving.'
    document.getElementById('note-title')?.focus()
    return
  }
  saving.value = true
  error.value = ''
  status.value = ''
  try {
    const payload = JSON.stringify({ title: title.value, content: content.value })
    const note = await api(selectedId.value ? `/api/notes/${selectedId.value}` : '/api/notes', {
      method: selectedId.value ? 'PUT' : 'POST', body: payload
    })
    selectedId.value = note.id
    notes.value = [note, ...notes.value.filter(item => item.id !== note.id)]
    status.value = 'All changes saved'
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function deleteNote() {
  if (!selectedId.value) return
  saving.value = true
  error.value = ''
  try {
    await api(`/api/notes/${selectedId.value}`, { method: 'DELETE' })
    notes.value = notes.value.filter(item => item.id !== selectedId.value)
    showDelete.value = false
    newNote()
    status.value = 'Note deleted'
  } catch (err) {
    showDelete.value = false
    error.value = err.message
  } finally {
    saving.value = false
  }
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function onShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    saveNote()
  }
}

onMounted(loadNotes)
</script>

<template>
  <div class="app-shell" @keydown="onShortcut">
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">✳</span><span>folio<span class="brand-dot">.</span></span></div>
      <div class="sidebar-main">
        <button class="new-button" type="button" @click="newNote"><span class="plus">＋</span> New note</button>
        <div class="side-label">WORKSPACE</div>
        <button class="nav-item" :class="{ active: view === 'all' }" type="button" @click="view = 'all'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>
          All notes <span class="count">{{ notes.length }}</span>
        </button>
        <button class="nav-item" :class="{ active: view === 'recent' }" type="button" @click="view = 'recent'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></svg>
          Recent
        </button>
      </div>
      <div class="sidebar-bottom"><div class="avatar">F</div><div><strong>Your workspace</strong><span>All your ideas in one place</span></div></div>
    </aside>

    <main class="main-area">
      <header class="topbar"><span>Workspace <span class="breadcrumb">/</span> {{ view === 'all' ? 'All notes' : 'Recent' }}</span><div class="topbar-right"><span class="online-dot"></span> Your personal space</div></header>
      <div class="page-content">
        <div class="page-heading"><div><div class="eyebrow">YOUR CREATIVE SPACE</div><h1>Good ideas start here<span>.</span></h1><p>A home for everything on your mind. Capture it, keep it, make it yours.</p></div><div class="heading-decoration" aria-hidden="true">✳</div></div>
        <div class="workspace-grid">
          <section class="notes-panel" aria-label="Notes list">
            <div class="panel-heading"><div><h2>My notes</h2><p>{{ notes.length }} {{ notes.length === 1 ? 'note' : 'notes' }} in your collection</p></div><button class="icon-button mobile-new" type="button" aria-label="New note" @click="newNote">＋</button></div>
            <label class="search-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></svg><input v-model="search" type="search" placeholder="Search your notes..." aria-label="Search notes" /></label>
            <div v-if="loading" class="empty-list">Loading your notes…</div>
            <div v-else-if="!filteredNotes.length" class="empty-list"><div class="empty-icon">✦</div><strong>{{ search ? 'No matching notes' : 'A fresh page awaits' }}</strong><span>{{ search ? 'Try a different search.' : 'Create your first note to get started.' }}</span></div>
            <div v-else class="notes-list"><button v-for="note in filteredNotes" :key="note.id" class="note-card" :class="{ selected: note.id === selectedId }" type="button" @click="selectNote(note)"><span class="note-card-top"><strong>{{ note.title }}</strong><span class="card-spark">✦</span></span><span class="note-preview">{{ note.content || 'No content yet' }}</span><span class="note-date">{{ formatDate(note.updatedAt) }}</span></button></div>
          </section>

          <section id="editor" class="editor-panel" aria-label="Note editor">
            <div class="editor-header"><div><span class="editor-kicker">{{ selected ? 'EDITING NOTE' : 'NEW NOTE' }}</span><h2>{{ selected ? 'Your note' : 'Create something new' }}</h2></div><div class="editor-actions"><button v-if="selected" class="delete-button" type="button" aria-label="Delete note" title="Delete note" @click="showDelete = true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg></button><span class="editor-ornament">✳</span></div></div>
            <form @submit.prevent="saveNote"><label class="field-label" for="note-title">TITLE</label><input id="note-title" v-model="title" class="title-input" type="text" maxlength="120" placeholder="Give your note a title..." required /><div class="field-divider"></div><label class="field-label" for="note-content">YOUR THOUGHTS</label><textarea id="note-content" v-model="content" maxlength="20000" placeholder="Start writing. Every great idea begins with a single thought..."></textarea><div class="editor-footer"><span class="word-count">{{ wordCount }} {{ wordCount === 1 ? 'word' : 'words' }} <span>·</span> {{ content.length }} characters</span><button class="save-button" type="submit" :disabled="saving"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h12l3 3v13H4V4h1Zm2 0v6h9V4M7 20v-7h10v7"/></svg>{{ saving ? 'Saving…' : selected ? 'Save changes' : 'Create note' }}</button></div></form>
            <p v-if="error" class="message error" role="alert">{{ error }} <button v-if="loading" type="button" @click="loadNotes">Retry</button></p><p v-else-if="status" class="message success" role="status">✓ {{ status }}</p>
          </section>
        </div>
        <footer class="page-footer"><span>Made for the moments worth remembering.</span><span>Folio © {{ new Date().getFullYear() }}</span></footer>
      </div>
    </main>
    <div v-if="showDelete" class="modal-backdrop" @click.self="showDelete = false"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="delete-title"><div class="modal-symbol">!</div><h2 id="delete-title">Delete this note?</h2><p>“{{ selected?.title }}” will be permanently removed. This can't be undone.</p><div class="modal-actions"><button type="button" class="cancel-button" @click="showDelete = false">Keep note</button><button type="button" class="confirm-delete" :disabled="saving" @click="deleteNote">{{ saving ? 'Deleting…' : 'Delete note' }}</button></div></div></div>
  </div>
</template>
