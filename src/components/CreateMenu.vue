<!-- Bencho Create menu · MIT License · https://bencho.dev/licence · Vue port -->
<script setup>
import { onUnmounted, ref } from 'vue'
const props = defineProps({ language: { type: String, default: 'en' }, label: { type: String, default: '' } })
const emit = defineEmits(['choose'])
const open = ref(false), sink = ref(false), root = ref(null)
let beat
const items = [
  { kind: 'document', icon: '▤', en: 'Document', zh: '文档' },
  { kind: 'board', icon: '▦', en: 'Board', zh: '看板' },
  { kind: 'folder', icon: '▱', en: 'Folder', zh: '文件夹' },
  { kind: 'spreadsheet', icon: '▥', en: 'Spreadsheet', zh: '电子表格' }
]
/* A 60ms press handoff begins the panel during the 120ms sink. */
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
    <button type="button" class="create-trigger" :aria-expanded="open" aria-haspopup="menu" @click="toggle"><span aria-hidden="true">＋</span>{{ label || (language === 'zh' ? '新建' : 'New note') }}</button>
    <div v-if="open" class="create-panel" role="menu" :aria-label="language === 'zh' ? '新建文件类型' : 'Create file type'"><button v-for="(item, i) in items" :key="item.kind" type="button" role="menuitem" :style="{ '--i': i }" @click="choose(item.kind)"><span aria-hidden="true">{{ item.icon }}</span>{{ language === 'zh' ? item.zh : item.en }}</button></div>
  </div>
</template>
<style scoped>
.create-menu{--fill-slab:var(--button);--fill-on:var(--button-ink);--pane-edge:var(--line);position:relative;z-index:4;display:inline-flex;align-items:center;isolation:isolate;flex:none}.create-menu.open{z-index:40}.create-menu.sink{transform:scale(.96)}.create-trigger{display:flex;align-items:center;justify-content:center;gap:6px;min-height:39px;padding:0 15px;border:1px solid color-mix(in srgb,var(--fill-on) 18%,transparent);border-radius:99px;background:var(--fill-slab);color:var(--fill-on);font-size:12px;font-weight:800;white-space:nowrap;transition:transform .12s}.create-trigger span{font-size:19px;font-weight:400;line-height:0}.create-panel{position:absolute;top:43px;left:0;display:grid;gap:2px;width:212px;padding:7px;border:1px solid var(--pane-edge);border-radius:0 0 24px 24px;background:var(--fill-slab);box-shadow:0 18px 35px #0003;animation:panel-in .24s cubic-bezier(.2,.8,.2,1) both}.create-panel button{display:flex;align-items:center;gap:11px;min-height:39px;padding:0 10px;border:0;border-radius:16px;background:transparent;color:var(--fill-on);text-align:left;font:600 13px 'DM Sans',sans-serif;animation:row-in .24s cubic-bezier(.2,.8,.2,1) calc(30ms + var(--i)*22ms) both}.create-panel button:hover,.create-panel button:focus-visible{background:color-mix(in srgb,var(--fill-on) 14%,transparent)}.create-panel button span{font-size:17px;width:20px;text-align:center}@keyframes panel-in{from{opacity:0;transform:translateY(-8px) scale(.95)}}@keyframes row-in{from{opacity:0;transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){.create-menu *{animation:none!important;transition:none!important}}
.create-menu{--fill-slab:#fff;--fill-on:#111;--pane-edge:#d1d5d8}
:global([data-theme='dark']) .create-menu{--fill-slab:#0b0b0d;--fill-on:#fff;--pane-edge:#414141}
.create-menu.open .create-trigger{position:relative;z-index:2;border-radius:24px 24px 10px 24px;transform:translateY(1px);box-shadow:0 5px 16px #0002}
.create-panel{top:calc(100% + 7px);right:0;left:auto;width:min(212px,calc(100vw - 40px));border-radius:22px 10px 24px 24px;transform-origin:top right;animation:panel-flow .38s cubic-bezier(.2,1.18,.3,1) both}
.create-panel::before{content:'';position:absolute;z-index:-1;top:-9px;right:18px;width:22px;height:13px;border-radius:0 0 9px 9px;background:var(--fill-slab)}
.create-panel button{transition:background .2s,transform .25s cubic-bezier(.2,1.18,.3,1)}
.create-panel button:hover{transform:translateX(3px)}
@keyframes panel-flow{0%{opacity:0;transform:translateY(-14px) scale(.88,.72);filter:blur(3px)}70%{opacity:1;transform:translateY(2px) scale(1.015,1.025);filter:blur(0)}100%{transform:translateY(0) scale(1)}}
@media(prefers-reduced-motion:reduce){.create-panel{animation:none}.create-panel button:hover{transform:none}}
</style>
