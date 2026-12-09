<!-- Bencho Eye tracker · MIT License · https://bencho.dev/licence · Vue port -->
<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
const props = defineProps({ language: { type: String, default: 'en' } })
const box = ref(null), eyes = ref([{ x: 40, y: 50, w: 11, h: 14 }, { x: 60, y: 50, w: 11, h: 14 }]), bubble = ref('')
let raf = 0, blinkTimer = 0, bubbleTimer = 0, seen = true
const state = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, lid: 1 }
const lines = { en: ['Hey, I see you.', 'Boop.', 'Keep an idea here.', 'Hi there!'], zh: ['我看到你了。', '啵！', '把想法放这里。', '你好！'] }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/* One sprung yaw and pitch drives both eyes, so they never disagree.
   The eye heading toward the rim narrows as it turns away. */
function draw() {
  const yaw = Math.asin(Math.max(-.92, Math.min(.92, state.x))), pitch = -Math.asin(Math.max(-.92, Math.min(.92, state.y)))
  eyes.value = [-.19, .19].map(x0 => {
    const z0 = Math.sqrt(1 - x0 * x0)
    const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw)
    const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
    const z2 = z1 * Math.cos(pitch), near = Math.max(0, Math.min(1, z2)), k = .45 + .55 * near
    return { x: 50 + x1 * 50, y: 50 - z1 * Math.sin(pitch) * 50, w: 11 * k * (.7 + .3 * near), h: Math.max(.6, 15 * k * state.lid) }
  })
}
function tick() {
  if (!seen || document.hidden) { raf = 0; return }
  if (reduced()) { state.x = state.tx; state.y = state.ty; draw(); raf = 0; return }
  else { state.vx += (state.tx - state.x) * .06 - state.vx * .22; state.vy += (state.ty - state.y) * .06 - state.vy * .22; state.x += state.vx; state.y += state.vy }
  draw(); raf = requestAnimationFrame(tick)
}
function aim(event) {
  const frame = box.value?.parentElement?.getBoundingClientRect(), r = box.value?.getBoundingClientRect()
  if (!frame || !r || event.clientX < frame.left || event.clientX > frame.right || event.clientY < frame.top || event.clientY > frame.bottom) { state.tx = state.ty = 0; return }
  const dx = event.clientX - (r.left + r.width / 2), dy = event.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, far = Math.min(.85, Math.tanh(d / Math.max(60, frame.width * .28)) * .9)
  state.tx = dx / d * far; state.ty = dy / d * far
  if (reduced()) draw()
}
function poke() { const list = lines[props.language] || lines.en; bubble.value = list[Math.floor(Math.random() * list.length)]; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.value = '', 1800) }
let io
onMounted(() => { window.addEventListener('pointermove', aim, { passive: true }); io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick) }); io.observe(box.value); if (!reduced()) blinkTimer = setInterval(() => { state.lid = .08; setTimeout(() => state.lid = 1, 160) }, 3000); raf = requestAnimationFrame(tick) })
onUnmounted(() => { window.removeEventListener('pointermove', aim); io?.disconnect(); cancelAnimationFrame(raf); clearInterval(blinkTimer); clearTimeout(bubbleTimer) })
</script>
<template><div ref="box" class="eye-tracker"><button type="button" :aria-label="language === 'zh' ? '和小方格打招呼' : 'Say hello to the square'" @click="poke"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="eye-body" d="M30 6 H70 A24 24 0 0 1 94 30 V70 A24 24 0 0 1 70 94 H30 A24 24 0 0 1 6 70 V30 A24 24 0 0 1 30 6 Z"/><rect v-for="(eye, i) in eyes" :key="i" class="eye-eye" :x="eye.x-eye.w/2" :y="eye.y-eye.h/2" :width="eye.w" :height="eye.h" :rx="Math.min(4.5,eye.w/2,eye.h/2)"/></svg></button><span v-if="bubble" class="eye-bubble" role="status">{{ bubble }}</span></div></template>
<style scoped>.eye-tracker{--fill-slab:var(--ink);--fill-on:var(--bg);--font-ui:'DM Sans',sans-serif;position:relative;width:80px;height:80px;flex:none}.eye-tracker button{width:100%;height:100%;padding:0;border:0;background:transparent;transition:transform .42s cubic-bezier(.24,1.34,.38,1)}.eye-tracker button:active{transform:scale(.96)}.eye-tracker svg{display:block;width:100%;height:100%;filter:drop-shadow(0 8px 10px #0002)}.eye-body{fill:var(--fill-slab)}.eye-eye{fill:var(--fill-on)}.eye-bubble{position:absolute;left:64px;top:55px;z-index:2;padding:8px 12px;border-radius:6px 14px 14px 14px;background:var(--ink);color:var(--bg);font:500 12px var(--font-ui);white-space:nowrap;animation:bubble-in .22s cubic-bezier(.24,1.34,.38,1)}@keyframes bubble-in{from{opacity:0;transform:scale(.85)}}@media(prefers-reduced-motion:reduce){.eye-tracker button,.eye-bubble{animation:none;transition:none}}</style>
