<!-- Bencho Signature pad · MIT License · https://bencho.dev/licence -->
<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'

/* ══ Signature pad ════════════════════════════════════════
   Sign on the line. The ink thins as the pen moves faster and
   pools as it slows. Each short SVG curve has its own width,
   so it stays crisp when the card folds into the Signed pill. */
const props = defineProps({ storageKey:{type:String,required:true}, labels:{type:Object,required:true} })
const W = 300, H = 180, SOFT_MS = 220, FOLD_MS = 1500
const pad = ref(null), strokes = ref([]), cut = ref(null)
const signed = ref(false), settled = ref(false), drawing = ref(false)
let last = { x:0, y:0, t:0, w:0 }, softTimer, foldTimer, rewindFrame
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v,a,b) => Math.min(b, Math.max(a,v))
const total = computed(() => strokes.value.reduce((n,s) => n+s.length,0))
const inked = computed(() => total.value > 0)

function load() {
  clearTimeout(softTimer); clearTimeout(foldTimer)
  try {
    const data = JSON.parse(localStorage.getItem(props.storageKey) || '[]')
    strokes.value = Array.isArray(data) ? data.filter(s => Array.isArray(s)).slice(0,30) : []
  } catch { strokes.value = [] }
  signed.value = strokes.value.length > 0
  settled.value = signed.value; cut.value = null
}
watch(() => props.storageKey, load, { immediate:true })
function persist() { try { localStorage.setItem(props.storageKey, JSON.stringify(strokes.value)) } catch { /* Signing still works in this visit. */ } }
function local(event) {
  const box = pad.value.getBoundingClientRect()
  return { x:clamp((event.clientX-box.left)*W/box.width,0,W), y:clamp((event.clientY-box.top)*H/box.height,0,H) }
}
function down(event) {
  if (cut.value !== null || signed.value || event.target.closest('button')) return
  event.currentTarget.setPointerCapture?.(event.pointerId)
  clearTimeout(softTimer); clearTimeout(foldTimer)
  settled.value = false; drawing.value = true
  const p=local(event), w=2.5
  last={...p,t:performance.now(),w}
  strokes.value.push([{...p,w}])
}
function move(event) {
  if (!drawing.value || total.value >= 2500) return
  const raw=local(event), x=last.x+(raw.x-last.x)*.625, y=last.y+(raw.y-last.y)*.625
  const d=Math.hypot(x-last.x,y-last.y)
  if (d<.8) return
  const t=performance.now(), speed=d/Math.max(1,t-last.t)
  const target=5.8-(5.8-1.8)*clamp(speed/1.6,0,1)
  const w=last.w+(target-last.w)*.35
  last={x,y,t,w}
  strokes.value[strokes.value.length-1].push({x,y,w})
}
function up(event) {
  try { event.currentTarget.releasePointerCapture(event.pointerId) } catch { /* Pointer may not be captured. */ }
  if (!drawing.value) return
  drawing.value=false; persist()
  softTimer=setTimeout(() => { if (inked.value) settled.value=true }, reduced()?0:SOFT_MS)
  foldTimer=setTimeout(() => { if (inked.value) signed.value=true }, reduced()?0:FOLD_MS)
}
function clear() {
  if (!inked.value || cut.value !== null) return
  clearTimeout(softTimer); clearTimeout(foldTimer)
  signed.value=false; settled.value=false
  if (reduced()) { strokes.value=[]; persist(); return }
  const n=total.value, duration=clamp(n*5,350,2400), start=performance.now()
  const step=t => {
    const k=Math.min(1,(t-start)/duration)
    const eased=k<.5?2*k*k:1-(-2*k+2)**2/2
    cut.value=Math.round(n*(1-eased))
    if (k<1) rewindFrame=requestAnimationFrame(step)
    else { strokes.value=[]; cut.value=null; persist() }
  }
  rewindFrame=requestAnimationFrame(step)
}
function again() { strokes.value=[]; signed.value=false; settled.value=false; persist() }
const paths = computed(() => {
  const out=[]; let left=cut.value ?? Infinity
  strokes.value.forEach((stroke,j) => {
    const n=Math.min(stroke.length,left); left-=stroke.length
    if (n===1) out.push({ key:`${j}-dot`, cx:stroke[0].x, cy:stroke[0].y, r:stroke[0].w/2 })
    for (let i=1;i<n;i++) {
      const a=stroke[i-1],b=stroke[i],prev=stroke[i-2]
      const start=i===1?a:{x:(prev.x+a.x)/2,y:(prev.y+a.y)/2}
      const end=i===stroke.length-1?b:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}
      out.push({key:`${j}-${i}`,d:`M${start.x.toFixed(1)} ${start.y.toFixed(1)}Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,w:(a.w+b.w)/2})
    }
  })
  return out
})
onUnmounted(() => { clearTimeout(softTimer); clearTimeout(foldTimer); if (rewindFrame) cancelAnimationFrame(rewindFrame) })
</script>

<template>
  <div class="sig-frame">
    <div ref="pad" class="sig" :class="{ 'sig-signed':signed, 'sig-settled':settled, 'sig-inked':inked && !settled && !signed }" :aria-label="labels.pad" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @contextmenu.prevent>
      <div class="sig-face"><span class="sig-line"></span><span class="sig-hint">{{ labels.hint }}</span><svg class="sig-ink" viewBox="0 0 300 180" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" :aria-label="inked ? labels.signed : labels.empty"><template v-for="piece in paths" :key="piece.key"><circle v-if="piece.cx !== undefined" :cx="piece.cx" :cy="piece.cy" :r="piece.r" fill="currentColor"/><path v-else :d="piece.d" :stroke-width="piece.w"/></template></svg></div>
      <button type="button" class="sig-clear" :tabindex="inked && !settled && !signed ? 0 : -1" @pointerdown.stop @click="clear">{{ labels.clear }}</button>
      <span class="sig-said" aria-live="polite"><button v-if="signed" type="button" class="sig-pill" :aria-label="labels.again" @pointerdown.stop @click="again"><span aria-hidden="true">✓</span> {{ labels.signed }}</button></span>
    </div>
  </div>
</template>

<style scoped>
/* A fixed frame keeps the fold from moving the surrounding editor. */
.sig-frame{display:grid;place-items:center;width:min(100%,300px);height:180px;margin:0 auto}
.sig{position:relative;flex:none;width:300px;height:180px;border-radius:20px;overflow:hidden;background:var(--surface-alt);color:var(--ink);font-family:'DM Sans',sans-serif;touch-action:none;user-select:none;cursor:crosshair;box-shadow:inset 0 0 0 1px var(--line);transition:width 600ms cubic-bezier(.22,1,.36,1),height 600ms cubic-bezier(.22,1,.36,1),border-radius 600ms cubic-bezier(.22,1,.36,1)}
.sig-signed{width:112px;height:40px;border-radius:20px;cursor:default}
.sig-face{position:absolute;left:50%;top:50%;width:300px;height:180px;translate:-50% -50%;transition:scale 600ms cubic-bezier(.22,1,.36,1),opacity 420ms ease 220ms}.sig-signed .sig-face{scale:.35;opacity:0;transition:scale 600ms cubic-bezier(.22,1,.36,1),opacity 420ms ease 160ms}
.sig-line{position:absolute;top:128px;left:28px;right:28px;height:1px;background:currentColor;opacity:.16}.sig-hint{position:absolute;top:140px;left:0;right:0;text-align:center;font-size:12px;opacity:.38;transition:opacity 220ms ease}.sig-inked .sig-hint,.sig-settled .sig-hint{opacity:0}
.sig-ink{position:absolute;inset:0;width:300px;height:180px;pointer-events:none;transition:opacity 260ms ease}.sig-settled .sig-ink{opacity:.3}
.sig-clear{position:absolute;top:10px;right:10px;height:28px;padding:0 12px;border:0;border-radius:10px;background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink);font-size:12px;opacity:0;scale:.9;pointer-events:none;transition:opacity 160ms ease,scale 220ms cubic-bezier(.24,1.34,.38,1)}.sig-inked .sig-clear{opacity:1;scale:1;pointer-events:auto}
.sig-said{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.sig-pill{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:100%;border:0;background:none;color:inherit;font-size:13px;white-space:nowrap;pointer-events:auto;animation:sig-said 320ms ease 420ms both}.sig-pill span{animation:sig-check 420ms cubic-bezier(.3,1.6,.4,1) 460ms both}
@keyframes sig-said{from{opacity:0}}@keyframes sig-check{from{opacity:0;scale:.3;rotate:-20deg}}
@media(prefers-reduced-motion:reduce){.sig,.sig *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>
