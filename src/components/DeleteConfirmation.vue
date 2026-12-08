<!-- Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436 -->
<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
const props = defineProps({ heading:String, message:String, cancelLabel:String, deleteLabel:String, busy:Boolean })
const emit = defineEmits(['cancel','confirm'])
const dialog = ref(null)
const cancelButton = ref(null)
const confirmButton = ref(null)
const deleting = ref(false)
let timer
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function cancel() { if (!deleting.value && !props.busy) emit('cancel') }
function confirm() {
  if (deleting.value || props.busy) return
  deleting.value = true
  timer = setTimeout(() => emit('confirm'), reduced() ? 0 : 1250)
}
function keydown(event) {
  if (event.key === 'Escape') { event.stopPropagation(); cancel() }
  if (event.key !== 'Tab') return
  if (event.shiftKey && document.activeElement === cancelButton.value) { event.preventDefault(); confirmButton.value?.focus() }
  else if (!event.shiftKey && document.activeElement === confirmButton.value) { event.preventDefault(); cancelButton.value?.focus() }
}
onMounted(() => nextTick(() => cancelButton.value?.focus()))
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="u436-backdrop" @click.self="cancel">
    <div class="u436" :class="{ 'is-del':deleting }" @keydown="keydown">
      <div ref="dialog" class="u436-d" role="alertdialog" aria-modal="true" aria-labelledby="u436-title" aria-describedby="u436-description" tabindex="-1">
        <div class="u436-ic" aria-hidden="true"><svg viewBox="0 0 32 32"><defs><clipPath id="u436-clip"><rect x="-10" y="-30" width="52" height="40.5"/></clipPath></defs><g clip-path="url(#u436-clip)"><g class="doc"><path d="M12.5 -1.5h5l3 3v8h-8z"/><path d="M14.5 3.5h3.5M14.5 6h3.5" stroke-width="1.2"/></g></g><g class="lid"><path d="M5.5 9.5h21"/><path d="M12.5 9V7a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 19.5 7v2"/></g><g class="bd"><path d="M8 10.5l1.3 14.6a2.4 2.4 0 0 0 2.4 2.2h8.6a2.4 2.4 0 0 0 2.4-2.2L24 10.5"/><path d="M13.5 15v7.5M18.5 15v7.5"/></g></svg></div>
        <h3 id="u436-title">{{ heading }}</h3><p id="u436-description">{{ message }}</p>
        <div class="u436-bs"><button ref="cancelButton" type="button" class="u436-no" :disabled="deleting || busy" @click="cancel">{{ cancelLabel }}</button><button ref="confirmButton" type="button" class="u436-ok" :disabled="deleting || busy" @click="confirm">{{ deleteLabel }}</button></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.u436-backdrop{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#000a;backdrop-filter:blur(5px)}
.u436{position:relative;width:min(100%,340px);display:grid;place-items:center;color:var(--ink)}
.u436-d{width:min(100%,296px);padding:22px 22px 20px;border-radius:20px;background:var(--surface);box-shadow:0 0 0 1px var(--line),0 28px 56px -24px var(--shadow),0 4px 12px -4px var(--shadow);outline:none;animation:u436-in .55s cubic-bezier(.3,1.45,.5,1) both}
.u436-ic{width:60px;height:60px;margin-bottom:16px;border-radius:18px;display:grid;place-items:center;background:var(--surface-alt);color:var(--ink)}
.u436-ic svg{width:38px;height:38px;overflow:visible;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.u436-ic .lid{transform-box:view-box;transform-origin:6px 9.5px}.u436-ic .bd{transform-box:view-box;transform-origin:16px 27px}.u436-ic .doc{opacity:0}.u436-ic .doc path{fill:var(--surface);stroke:currentColor;stroke-width:1.5}
.u436.is-del .u436-ic .lid{animation:u436-lid 1.25s cubic-bezier(.3,1.3,.5,1)}.u436.is-del .u436-ic .doc{animation:u436-doc 1.25s cubic-bezier(.5,0,.6,1)}.u436.is-del .u436-ic .bd{animation:u436-bd 1.25s ease-out}.u436.is-del .u436-ic{animation:u436-tile 1.25s ease-out}
.u436-d h3{margin:0;font-size:17px;font-weight:700;letter-spacing:-.025em}.u436-d p{margin:6px 0 20px;font-size:13px;line-height:1.55;color:var(--muted)}.u436-bs{display:flex;gap:8px}.u436-bs button{flex:1;height:42px;border:0;border-radius:12px;font-size:14px;font-weight:650;transition:transform .45s cubic-bezier(.34,1.7,.5,1),background-color .15s,opacity .2s}.u436-bs button:active:not(:disabled){transform:scale(.94);transition:transform .1s}.u436-no{background:transparent;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)}.u436-no:hover:not(:disabled){background:var(--surface-alt)}.u436-ok{background:var(--ink);color:var(--bg)}.u436-ok:hover:not(:disabled){opacity:.8}.u436-bs button:disabled{cursor:default;opacity:.5}
@keyframes u436-in{from{transform:translateY(14px) scale(.9);opacity:0}to{transform:none;opacity:1}}
@keyframes u436-lid{0%{transform:none}22%,58%{transform:rotate(-38deg)}74%{transform:rotate(7deg)}86%,100%{transform:none}}
@keyframes u436-doc{0%,14%{opacity:0;transform:translateY(-14px) rotate(-8deg)}26%{opacity:1;transform:translateY(-12px) rotate(-4deg)}52%{opacity:1;transform:translateY(9px) rotate(0)}60%,100%{opacity:1;transform:translateY(14px)}}
@keyframes u436-bd{0%,72%{transform:none}80%{transform:scale(1.07,.9)}90%{transform:scale(.97,1.04)}100%{transform:none}}
@keyframes u436-tile{0%,74%{transform:none}80%{transform:translateY(2px)}90%{transform:translateY(-1px)}100%{transform:none}}
@media(prefers-reduced-motion:reduce){.u436 *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>
