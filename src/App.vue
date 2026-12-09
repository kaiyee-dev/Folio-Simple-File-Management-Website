<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import DayNightToggle from './components/DayNightToggle.vue'
import DeleteConfirmation from './components/DeleteConfirmation.vue'
import HeatMap from './components/HeatMap.vue'
import HeroDotField from './components/HeroDotField.vue'
import ParticleField from './components/ParticleField.vue'
import ScrollLight from './components/ScrollLight.vue'
import ClosingWave from './components/ClosingWave.vue'
import FooterPixelField from './components/FooterPixelField.vue'

const copy = {
  en: {
    navWorkspace: 'Workspace', navHome: 'Home', navMenu: 'Open menu', closeMenu: 'Close menu', newNote: 'New note', light: 'Light', dark: 'Dark',
    switchTheme: 'Switch color theme', switchLanguage: 'Switch language',
    heroTag: 'A PLACE FOR WHAT MATTERS', heroLineOne: 'Make space', heroLineTwo: 'for ideas.',
    heroAside: 'Your thoughts deserve more than a blank page. Capture them, shape them, return to them.',
    heroScroll: 'SCROLL TO YOUR NOTES', heroMeta: 'A thoughtful home for every thought.', heroEdition: 'EST. 2026 / VOL. 01',
    sectionIndex: '01 / YOUR WORKSPACE', notesHeading: 'Thoughts in progress.', notesHeadingLead: 'Thoughts in ', notesHeadingAccent: 'progress.',
    sectionAside: 'Everything you write, all in one place. Select a note to continue where you left off.',
    allNotes: 'All notes', recent: 'Recent', search: 'Search titles or content',
    loading: 'Loading your notes…', loadFailed: 'Could not load your notes.', retry: 'Try again',
    noMatches: 'Nothing found.', noMatchesHint: 'Try another search term.',
    empty: 'A fresh page awaits.', emptyHint: 'Create your first note to begin.',
    noContent: 'No content yet', editorIndex: '02 / THE EDITOR', archiveLabel: 'FOLIO ARCHIVE', confirmationLabel: 'FOLIO / CONFIRMATION',
    editingNote: 'Edit your note.', createHeading: 'Start something new.',
    editorHint: 'A clear space to put your thoughts into words.',
    titleLabel: 'TITLE', contentLabel: 'YOUR THOUGHTS',
    titlePlaceholder: 'Give this thought a name…', contentPlaceholder: 'Begin writing here…',
    words: 'words', word: 'word', characters: 'characters',
    create: 'Create note', save: 'Save changes', saving: 'Saving…',
    saved: 'All changes saved', deleted: 'Note deleted', deleteLabel: 'Delete note',
    deleteHeading: 'Delete this note?', deleteBefore: '“', deleteAfter: '” will be permanently removed. This cannot be undone.',
    keep: 'Keep note', delete: 'Delete note', deleting: 'Deleting…',
    footerLeft: 'Keep the thoughts worth keeping.', footerRight: 'Made for curious minds.',
    closingTag: '03 / THE NEXT PAGE', closingLineOne: 'Your next idea', closingLineTwo: 'begins here.', closingAction: 'Start a note', backToTop: 'Back to top ↑',
    creatorLabel: 'CREATOR', emailLabel: 'EMAIL', elsewhereLabel: 'ELSEWHERE', copyEmail: 'COPY', copiedEmail: 'COPIED',
    discardPrompt: 'Discard your unsaved changes?', titleRequired: 'Please enter a title.',
    invalidBody: 'Title and content must be text.', titleTooLong: 'Title must be 120 characters or fewer.',
    contentTooLong: 'Content must be 20,000 characters or fewer.', noteMissing: 'Note not found.',
    invalidId: 'Invalid note ID.', invalidJson: 'Invalid JSON.', tooLarge: 'Request is too large.',
    genericError: 'Something went wrong. Please try again.',
    pageTitle: 'Folio — A home for your ideas', pageDescription: 'Capture, find, and shape your notes.'
  },
  zh: {
    navWorkspace: '工作区', navHome: '首页', navMenu: '打开菜单', closeMenu: '关闭菜单', newNote: '新建笔记', light: '亮色', dark: '暗色',
    switchTheme: '切换亮色或暗色模式', switchLanguage: '切换语言',
    heroTag: '给重要的想法留个位置', heroLineOne: '为想法', heroLineTwo: '留出空间。',
    heroAside: '每个念头都值得被认真收藏。记录、打磨，再随时回来接着写。',
    heroScroll: '向下查看笔记', heroMeta: '让每个想法都有归处。', heroEdition: '始于 2026 / 第 01 卷',
    sectionIndex: '01 / 我的工作区', notesHeading: '正在生长的想法。', notesHeadingLead: '正在生长的', notesHeadingAccent: '想法。',
    sectionAside: '你的所有文字，都在这里。选择一则笔记，继续未写完的故事。',
    allNotes: '全部笔记', recent: '最近', search: '搜索标题或内容',
    loading: '正在加载笔记…', loadFailed: '无法加载笔记。', retry: '重试',
    noMatches: '没有找到结果。', noMatchesHint: '试试其他关键词。',
    empty: '从空白页开始。', emptyHint: '创建第一则笔记，记录你的想法。',
    noContent: '暂无内容', editorIndex: '02 / 编辑器', archiveLabel: 'FOLIO 笔记库', confirmationLabel: 'FOLIO / 删除确认',
    editingNote: '继续编辑。', createHeading: '写下新的想法。',
    editorHint: '把脑海里的想法，慢慢写成文字。',
    titleLabel: '标题', contentLabel: '笔记内容',
    titlePlaceholder: '给这个想法起个名字…', contentPlaceholder: '从这里开始写…',
    words: '词', word: '词', characters: '字符',
    create: '创建笔记', save: '保存修改', saving: '保存中…',
    saved: '所有修改已保存', deleted: '笔记已删除', deleteLabel: '删除笔记',
    deleteHeading: '删除这则笔记？', deleteBefore: '“', deleteAfter: '”将被永久删除，此操作无法撤销。',
    keep: '保留笔记', delete: '确认删除', deleting: '删除中…',
    footerLeft: '留住值得记住的想法。', footerRight: '献给好奇的你。',
    closingTag: '03 / 下一页', closingLineOne: '下一个想法，', closingLineTwo: '从这里开始。', closingAction: '写一则笔记', backToTop: '回到顶部 ↑',
    creatorLabel: '创作者', emailLabel: '邮箱', elsewhereLabel: '其他平台', copyEmail: '复制', copiedEmail: '已复制',
    discardPrompt: '放弃尚未保存的修改吗？', titleRequired: '请填写标题。',
    invalidBody: '标题和内容必须是文字。', titleTooLong: '标题不能超过 120 个字符。',
    contentTooLong: '内容不能超过 20,000 个字符。', noteMissing: '找不到这则笔记。',
    invalidId: '笔记编号无效。', invalidJson: '数据格式无效。', tooLarge: '请求内容过大。',
    genericError: '发生错误，请重试。',
    pageTitle: 'Folio — 想法的归处', pageDescription: '记录、查找和整理你的笔记。'
  }
}

function storedPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback } catch { return fallback }
}

const language = ref(storedPreference('folio-language', navigator.language.startsWith('zh') ? 'zh' : 'en'))
const theme = ref(storedPreference('folio-theme', 'light'))
if (!['en', 'zh'].includes(language.value)) language.value = 'en'
if (!['light', 'dark'].includes(theme.value)) theme.value = 'light'

watch(language, value => {
  document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en'
  document.title = copy[value].pageTitle
  document.querySelector('meta[name="description"]')?.setAttribute('content', copy[value].pageDescription)
  try { localStorage.setItem('folio-language', value) } catch { /* Preferences remain usable this visit. */ }
}, { immediate: true })
watch(theme, value => {
  document.documentElement.dataset.theme = value
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'dark' ? '#0e0e0e' : '#dce1e5')
  try { localStorage.setItem('folio-theme', value) } catch { /* Preferences remain usable this visit. */ }
}, { immediate: true })

const t = key => copy[language.value][key] || key
const notes = ref([])
const selectedId = ref(null)
const title = ref('')
const content = ref('')
const search = ref('')
const status = ref('')
const error = ref('')
const loadError = ref(false)
const loading = ref(true)
const saving = ref(false)
const showDelete = ref(false)
const view = ref('all')
const isScrolled = ref(false)
const isOverClosing = ref(false)
const emailCopied = ref(false)
const motionReady = ref(false)
let revealObserver
let scrollFrame = 0

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function updateScrollState() {
  if (scrollFrame) return
  scrollFrame = window.requestAnimationFrame(() => {
    const y = window.scrollY
    isScrolled.value = y > 48
    const closing = document.querySelector('.closing')?.getBoundingClientRect()
    isOverClosing.value = Boolean(closing && closing.top < 90 && closing.bottom > 0)
    if (!prefersReducedMotion()) {
      const hero = document.querySelector('.hero')
      if (hero) hero.style.setProperty('--scroll-progress', Math.min(y / Math.max(hero.offsetHeight, 1), 1).toFixed(3))
    }
    scrollFrame = 0
  })
}

function startMotion() {
  if (!prefersReducedMotion() && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' })
    document.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element))
    motionReady.value = true
  }
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
}

const selected = computed(() => notes.value.find(note => note.id === selectedId.value))
const isDirty = computed(() => selected.value
  ? title.value !== selected.value.title || content.value !== selected.value.content
  : Boolean(title.value || content.value))
const filteredNotes = computed(() => {
  const term = search.value.trim().toLowerCase()
  return notes.value.filter(note => {
    if (view.value === 'recent' && Date.now() - new Date(note.updatedAt).getTime() > 7 * 86400000) return false
    return !term || `${note.title} ${note.content}`.toLowerCase().includes(term)
  })
})
const wordCount = computed(() => content.value.trim() ? content.value.trim().split(/\s+/).length : 0)
const characterCount = computed(() => content.value.replace(/\s/g, '').length)
const noteCount = computed(() => String(notes.value.length).padStart(2, '0'))
const errorKeys = {
  'Please enter a title.': 'titleRequired',
  'Title and content must be text.': 'invalidBody',
  'Title must be 120 characters or fewer.': 'titleTooLong',
  'Content must be 20000 characters or fewer.': 'contentTooLong',
  'Note not found.': 'noteMissing', 'Invalid note ID.': 'invalidId',
  'Invalid JSON.': 'invalidJson', 'Request is too large.': 'tooLarge'
}
const errorText = computed(() => error.value ? t(errorKeys[error.value] || 'genericError') : '')

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Something went wrong.')
  return data
}

async function loadNotes() {
  loading.value = true
  loadError.value = false
  try { notes.value = await api('/api/notes') }
  catch { loadError.value = true }
  finally { loading.value = false }
}

function resetEditor() {
  selectedId.value = null
  title.value = ''
  content.value = ''
  status.value = ''
  error.value = ''
}

function newNote() {
  if (isDirty.value && !window.confirm(t('discardPrompt'))) return false
  resetEditor()
  nextTick(() => document.getElementById('note-title')?.focus())
  return true
}

function createFromNav() {
  if (newNote()) nextTick(() => document.getElementById('editor')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' }))
}

function selectNote(note) {
  if (note.id === selectedId.value) return
  if (isDirty.value && !window.confirm(t('discardPrompt'))) return
  selectedId.value = note.id
  title.value = note.title
  content.value = note.content
  status.value = ''
  error.value = ''
  if (window.innerWidth < 800) nextTick(() => document.getElementById('editor')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' }))
}

async function saveNote() {
  if (saving.value) return
  if (!title.value.trim()) {
    error.value = 'Please enter a title.'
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
    title.value = note.title
    content.value = note.content
    notes.value = [note, ...notes.value.filter(item => item.id !== note.id)]
    status.value = 'saved'
  } catch (err) { error.value = err.message }
  finally { saving.value = false }
}

async function deleteNote() {
  if (!selectedId.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    await api(`/api/notes/${selectedId.value}`, { method: 'DELETE' })
    notes.value = notes.value.filter(item => item.id !== selectedId.value)
    showDelete.value = false
    resetEditor()
    status.value = 'deleted'
  } catch (err) {
    showDelete.value = false
    error.value = err.message
  } finally { saving.value = false }
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language.value === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  }).format(date)
}

function onShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    saveNote()
  }
  if (event.key === 'Escape') showDelete.value = false
}

function scrollToWorkspace() { document.getElementById('workspace')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' }) }
async function copyCreatorEmail() {
  try { await navigator.clipboard.writeText('kaiyee0115@gmail.com'); emailCopied.value = true }
  catch { emailCopied.value = false }
}
onMounted(() => { loadNotes(); startMotion() })
onUnmounted(() => {
  revealObserver?.disconnect()
  window.removeEventListener('scroll', updateScrollState)
  if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
})
</script>

<template>
  <div class="site-shell" :class="{ 'motion-ready': motionReady }" @keydown="onShortcut">
    <header class="site-header" :class="{ 'is-scrolled': isScrolled, 'is-over-closing': isOverClosing }">
      <a class="brand-pill" href="#top" aria-label="Folio"><HeatMap compact /><span class="brand-indicator"></span></a>
      <nav class="header-links" :aria-label="t('navWorkspace')">
        <a href="#top">{{ t('navHome') }}</a>
        <button type="button" @click="scrollToWorkspace">{{ t('navWorkspace') }}</button>
      </nav>
      <div class="header-actions">
        <div class="desktop-preferences"><DayNightToggle :dark="theme === 'dark'" :label="t('switchTheme')" @toggle="theme = theme === 'light' ? 'dark' : 'light'" /><button class="utility-button language-button" type="button" :aria-label="t('switchLanguage')" @click="language = language === 'en' ? 'zh' : 'en'"><span class="language-orbit" aria-hidden="true">◎</span>{{ language === 'en' ? 'EN' : '中文' }}</button></div>
        <button class="nav-primary" type="button" @click="createFromNav">{{ t('newNote') }} <span aria-hidden="true">＋</span></button>
        <nav class="mobile-preferences" :aria-label="t('navWorkspace')"><button class="mobile-workspace" type="button" @click="scrollToWorkspace">{{ t('navWorkspace') }}</button><DayNightToggle :dark="theme === 'dark'" :label="t('switchTheme')" @toggle="theme = theme === 'light' ? 'dark' : 'light'" /><button class="utility-button language-button" type="button" :aria-label="t('switchLanguage')" @click="language = language === 'en' ? 'zh' : 'en'"><span class="language-orbit" aria-hidden="true">◎</span>{{ language === 'en' ? 'EN' : '中文' }}</button></nav>
      </div>
    </header>

    <main id="top">
      <section class="hero" aria-labelledby="hero-heading">
        <div class="hero-topline" data-reveal><span>{{ t('heroTag') }}</span><span>{{ t('heroEdition') }}</span></div>
        <div class="hero-visual"><HeroDotField /><HeatMap class="hero-heat" /></div>
        <div class="hero-bottom" data-reveal>
          <h1 id="hero-heading">{{ t('heroLineOne') }}<br /><em>{{ t('heroLineTwo') }}</em></h1>
          <p><ScrollLight :segments="[{ text: t('heroAside') }]" /></p>
        </div>
        <div class="hero-foot" data-reveal><button type="button" @click="scrollToWorkspace">{{ t('heroScroll') }}</button><span>{{ t('heroMeta') }}</span></div>
        <ParticleField />
      </section>

      <section id="workspace" class="workspace-section" aria-labelledby="workspace-heading">
        <div class="section-topline" data-reveal><span>{{ t('sectionIndex') }}</span><span>FOLIO / {{ noteCount }}</span></div>
        <div class="section-intro" data-reveal><h2 id="workspace-heading"><ScrollLight dramatic :segments="[{ text: t('notesHeading') }]" /> <sup>{{ noteCount }}</sup></h2><p><ScrollLight :segments="[{ text: t('sectionAside') }]" /></p></div>
        <div class="workspace-layout">
          <section class="library" :aria-label="t('allNotes')" data-reveal>
            <div class="library-toolbar">
              <div class="view-tabs" role="group" :aria-label="t('navWorkspace')">
                <button type="button" :class="{ active: view === 'all' }" :aria-pressed="view === 'all'" @click="view = 'all'">{{ t('allNotes') }} <span>{{ noteCount }}</span></button>
                <button type="button" :class="{ active: view === 'recent' }" :aria-pressed="view === 'recent'" @click="view = 'recent'">{{ t('recent') }}</button>
              </div>
              <button class="new-note-button" type="button" @click="newNote"><span aria-hidden="true">＋</span> {{ t('newNote') }}</button>
            </div>
            <label class="search-field"><span aria-hidden="true">⌕</span><input v-model="search" type="search" :placeholder="t('search')" :aria-label="t('search')" /></label>
            <div v-if="loading" class="library-empty" role="status">{{ t('loading') }}</div>
            <div v-else-if="loadError" class="library-empty" role="alert">{{ t('loadFailed') }} <button type="button" @click="loadNotes">{{ t('retry') }}</button></div>
            <div v-else-if="!filteredNotes.length" class="library-empty"><span class="empty-asterisk" aria-hidden="true">✳</span><strong>{{ t(search ? 'noMatches' : 'empty') }}</strong><p>{{ t(search ? 'noMatchesHint' : 'emptyHint') }}</p></div>
            <TransitionGroup v-else name="note" tag="div" class="note-list"><button v-for="(note, index) in filteredNotes" :key="note.id" class="note-row" :class="{ selected: selectedId === note.id }" type="button" @click="selectNote(note)"><span class="row-number">{{ String(index + 1).padStart(2, '0') }}</span><span class="row-body"><strong>{{ note.title }}</strong><span>{{ note.content || t('noContent') }}</span><small>{{ formatDate(note.updatedAt) }}</small></span><span class="row-arrow" aria-hidden="true">✳</span></button></TransitionGroup>
            <div class="library-foot"><span>{{ t('archiveLabel') }}</span><span>{{ noteCount }} / ∞</span></div>
          </section>

          <section id="editor" class="editor" :aria-label="t('editorIndex')" data-reveal>
            <div class="editor-topline"><span>{{ t('editorIndex') }}</span><span>{{ selected ? `N° ${String(selected.id).padStart(3, '0')}` : 'N° —' }}</span></div>
            <div class="editor-heading"><div><h3><ScrollLight :segments="[{ text: t(selected ? 'editingNote' : 'createHeading') }]" /></h3><p><ScrollLight :segments="[{ text: t('editorHint') }]" /></p></div><button v-if="selected" class="delete-trigger" type="button" :aria-label="t('deleteLabel')" @click="showDelete = true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg></button></div>
            <form @submit.prevent="saveNote"><label for="note-title">{{ t('titleLabel') }}</label><input id="note-title" v-model="title" type="text" maxlength="120" :placeholder="t('titlePlaceholder')" required /><label for="note-content">{{ t('contentLabel') }}</label><textarea id="note-content" v-model="content" maxlength="20000" :placeholder="t('contentPlaceholder')"></textarea><div class="editor-form-foot"><span>{{ language === 'zh' ? `${characterCount} 字` : `${wordCount} ${t(wordCount === 1 ? 'word' : 'words')}` }} <span class="foot-separator">/</span> {{ content.length }} {{ t('characters') }}</span><button class="save-button" type="submit" :disabled="saving">{{ saving ? t('saving') : t(selected ? 'save' : 'create') }} <span aria-hidden="true">✳</span></button></div></form>
            <p v-if="error" class="form-message error" role="alert">{{ errorText }}</p><p v-else-if="status" class="form-message" role="status">✓ {{ t(status) }}</p>
          </section>
        </div>
      </section>
      <section class="closing" aria-labelledby="closing-heading">
        <div class="closing-topline"><span>{{ t('closingTag') }}</span><span>FOLIO / {{ new Date().getFullYear() }}</span></div>
        <h2 id="closing-heading">{{ t('closingLineOne') }}<br /><em>{{ t('closingLineTwo') }}</em></h2>
        <div class="closing-stage"><ClosingWave /><button class="closing-action" type="button" @click="createFromNav"><span>{{ t('closingAction') }}</span><span class="closing-arrow" aria-hidden="true">↗</span></button></div>
        <div class="creator-note"><div><span>{{ t('creatorLabel') }}</span><strong>By KAIYEE</strong></div><div><span>{{ t('emailLabel') }}</span><div class="creator-email"><a href="mailto:kaiyee0115@gmail.com">kaiyee0115@gmail.com</a><button type="button" @click="copyCreatorEmail">{{ t(emailCopied ? 'copiedEmail' : 'copyEmail') }}</button></div></div><div><span>{{ t('elsewhereLabel') }}</span><a href="https://github.com/kaiyee-dev" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></div>
      </section>
    </main>

    <footer class="site-footer"><FooterPixelField /><div class="footer-meta"><span>© {{ new Date().getFullYear() }} FOLIO</span><span>By KAIYEE</span><a href="#top">{{ t('backToTop') }}</a></div><strong class="footer-wordmark" aria-label="Folio">FOLIO</strong></footer>
    <DeleteConfirmation v-if="showDelete" :heading="t('deleteHeading')" :message="`${t('deleteBefore')}${selected?.title}${t('deleteAfter')}`" :cancel-label="t('keep')" :delete-label="t('delete')" :busy="saving" @cancel="showDelete = false" @confirm="deleteNote" />
  </div>
</template>
