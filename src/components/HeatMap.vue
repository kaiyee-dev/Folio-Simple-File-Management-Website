<!-- Bencho Heat map · MIT License · https://bencho.dev/licence -->
<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

/* ══ Heat word ════════════════════════════════════════════
   The word is drawn to a grey field. The hand adds a soft round
   of heat; the field is then mapped to the site's silver scale.
   Keeping the field separate lets close strokes pool together. */
const W = 600, H = 170
const shown = ref(null)
let base, field, frame = 0, mounted = true
let pointer = { x: W / 2, y: H / 2, power: 0, target: 0 }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* The original uses a canvas shadow because shadowBlur works in Safari
   where ctx.filter may not. The same off-canvas shadow is used here. */
function buildField() {
  base = document.createElement('canvas')
  base.width = W; base.height = H
  const g = base.getContext('2d', { willReadFrequently:true })
  g.clearRect(0, 0, W, H)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = '800 137px Manrope, Arial, sans-serif'
  g.shadowColor = '#fff'; g.shadowBlur = 10; g.shadowOffsetX = -W * 3
  g.fillStyle = '#fff'; g.fillText('FOLIO', W / 2 + W * 3, H / 2 + 8, W - 20)
  g.shadowBlur = 0; g.shadowOffsetX = 0
  g.fillText('FOLIO', W / 2, H / 2 + 8, W - 20)
  field = g.getImageData(0, 0, W, H).data
  paint()
}
function paint() {
  const canvas = shown.value
  if (!canvas || !field) return
  const g = canvas.getContext('2d')
  const image = g.createImageData(W, H)
  const out = image.data
  const dark = document.documentElement.dataset.theme === 'dark'
  const rest = dark ? 200 : 75
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4
    const a = field[i + 3]
    if (a < 28) continue
    const distance = Math.hypot(x - pointer.x, y - pointer.y)
    const heat = pointer.power * Math.max(0, 1 - distance / 145) ** 2
    /* Small quantized squares keep the pixel edge visible as the
       field melts; the core stays readable in both themes. */
    const tone = Math.max(0, Math.min(255, rest + (dark ? 55 : -55) * heat))
    const dot = (x % 7 - 3) ** 2 + (y % 7 - 3) ** 2 < (heat > .1 ? 11 : 8)
    out[i] = tone; out[i + 1] = tone; out[i + 2] = tone
    out[i + 3] = dot ? Math.min(255, a * (0.75 + heat * 0.25)) : 0
  }
  g.putImageData(image, 0, 0)
}
function run() {
  if (frame || reduced()) return
  const step = () => {
    pointer.power += (pointer.target - pointer.power) * .16
    paint()
    if (Math.abs(pointer.target - pointer.power) > .008 && mounted) frame = requestAnimationFrame(step)
    else frame = 0
  }
  frame = requestAnimationFrame(step)
}
function move(event) {
  const box = shown.value.getBoundingClientRect()
  pointer.x = (event.clientX - box.left) * W / box.width
  pointer.y = (event.clientY - box.top) * H / box.height
  pointer.target = 1
  run()
}
function leave() { pointer.target = 0; run() }
onMounted(async () => {
  shown.value.width = W; shown.value.height = H
  try { await document.fonts.load('800 137px Manrope') } catch { /* fallback remains a word */ }
  if (mounted) buildField()
})
onUnmounted(() => { mounted = false; if (frame) cancelAnimationFrame(frame) })
</script>

<template>
  <div class="heat-map" @pointerenter="move" @pointermove="move" @pointerleave="leave">
    <canvas ref="shown" class="heat-canvas" aria-hidden="true"></canvas>
    <span class="heat-fallback" aria-hidden="true">FOLIO</span>
  </div>
</template>

<style scoped>
.heat-map{position:relative;width:100%;max-width:100%;aspect-ratio:600/170;user-select:none;overflow:hidden}
.heat-canvas{position:relative;z-index:1;display:block;width:100%;height:100%}
.heat-fallback{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font:800 clamp(55px,18vw,160px)/1 Manrope,sans-serif;letter-spacing:-.1em}
.heat-canvas:not([width]){opacity:0}.heat-canvas[width]+.heat-fallback{opacity:0}
@media(prefers-reduced-motion:reduce){.heat-map{pointer-events:none}}
</style>
