<!-- Bencho Create menu · MIT License · https://bencho.dev/licence · Vue port -->
<script setup>
import { onUnmounted, ref, useId } from 'vue'
const props = defineProps({ language: { type: String, default: 'en' }, label: { type: String, default: '' } })
const emit = defineEmits(['choose'])
const open = ref(false), sink = ref(false), root = ref(null)
const gooId = `folio-create-goo-${useId()}`
let beat
const items = [
  { kind: 'document', icon: '▤', en: 'Document', zh: '文档' },
  { kind: 'board', icon: '▦', en: 'Board', zh: '看板' },
  { kind: 'folder', icon: '▱', en: 'Folder', zh: '文件夹' },
  { kind: 'spreadsheet', icon: '▥', en: 'Spreadsheet', zh: '电子表格' }
]
/* Bencho's opaque blob is separate from text: an alpha threshold would
   eat antialiased glyph edges. A 60ms press handoff begins the spread
   during the 120ms sink, keeping the interaction continuous. */
function toggle() { if (open.value) { open.value = false; return }; sink.value = true; clearTimeout(beat); beat = setTimeout(() => { sink.value = false; open.value = true }, 60) }
function choose(kind) { open.value = false; emit('choose', kind) }
function away(event) { if (!root.value?.contains(event.target)) open.value = false }
function escape(event) { if (event.key === 'Escape') open.value = false }
document.addEventListener('pointerdown', away)
document.addEventListener('keydown', escape)
onUnmounted(() => { clearTimeout(beat); document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', escape) })
</script>
<template>
  <div ref="root" class="create-menu" :class="{ open, sink }">
    <svg width="0" height="0" aria-hidden="true"><filter :id="gooId"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"/></filter></svg>
    <div class="create-blob" :style="{ filter: `url(#${gooId})` }" aria-hidden="true"><span></span><span></span></div>
    <button type="button" class="create-trigger" :aria-expanded="open" aria-haspopup="menu" @click="toggle"><span aria-hidden="true">＋</span>{{ label || (language === 'zh' ? '新建' : 'New note') }}</button>
    <div v-if="open" class="create-panel" role="menu" :aria-label="language === 'zh' ? '新建文件类型' : 'Create file type'"><button v-for="(item, i) in items" :key="item.kind" type="button" role="menuitem" :style="{ '--i': i }" @click="choose(item.kind)"><span aria-hidden="true">{{ item.icon }}</span>{{ language === 'zh' ? item.zh : item.en }}</button></div>
  </div>
</template>
<style scoped>
.create-menu{--fill-slab:var(--button);--fill-on:var(--button-ink);--pane-edge:var(--line);position:relative;z-index:4;display:inline-flex;align-items:center;isolation:isolate;flex:none}.create-menu.open{z-index:40}.create-blob{position:absolute;z-index:-1;inset:0;pointer-events:none}.create-blob span{position:absolute;top:0;left:0;width:100%;height:100%;border-radius:99px;background:var(--fill-slab);transition:width .36s cubic-bezier(.24,1.34,.38,1),height .36s cubic-bezier(.24,1.34,.38,1),border-radius .36s}.create-blob span+span{opacity:0}.create-menu.open .create-blob span{width:212px;height:202px;border-radius:28px}.create-menu.sink{transform:scale(.96)}.create-trigger{display:flex;align-items:center;justify-content:center;gap:6px;min-height:39px;padding:0 15px;border:1px solid color-mix(in srgb,var(--fill-on) 18%,transparent);border-radius:99px;background:var(--fill-slab);color:var(--fill-on);font-size:12px;font-weight:800;white-space:nowrap;transition:transform .12s}.create-trigger span{font-size:19px;font-weight:400;line-height:0}.create-panel{position:absolute;top:43px;left:0;display:grid;gap:2px;width:212px;padding:7px;border:1px solid var(--pane-edge);border-radius:0 0 24px 24px;background:var(--fill-slab);box-shadow:0 18px 35px #0003;animation:panel-in .24s cubic-bezier(.2,.8,.2,1) both}.create-panel button{display:flex;align-items:center;gap:11px;min-height:39px;padding:0 10px;border:0;border-radius:16px;background:transparent;color:var(--fill-on);text-align:left;font:600 13px 'DM Sans',sans-serif;animation:row-in .24s cubic-bezier(.2,.8,.2,1) calc(30ms + var(--i)*22ms) both}.create-panel button:hover,.create-panel button:focus-visible{background:color-mix(in srgb,var(--fill-on) 14%,transparent)}.create-panel button span{font-size:17px;width:20px;text-align:center}@keyframes panel-in{from{opacity:0;transform:translateY(-8px) scale(.95)}}@keyframes row-in{from{opacity:0;transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){.create-menu *{animation:none!important;transition:none!important}}
.create-menu{--fill-slab:#fff;--fill-on:#111;--pane-edge:#d1d5d8}
:global([data-theme='dark']) .create-menu{--fill-slab:#0b0b0d;--fill-on:#fff;--pane-edge:#414141}
</style>
