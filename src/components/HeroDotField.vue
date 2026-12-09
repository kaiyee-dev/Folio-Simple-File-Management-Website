<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let resizeObserver, themeObserver, intersectionObserver, frame = 0, visible = true, last = 0
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function draw() {
  if (!canvas.value) return
  const width = canvas.value.clientWidth
  const height = canvas.value.clientHeight
  const context = canvas.value.getContext('2d')
  const dark = document.documentElement.dataset.theme === 'dark'
  const phase = reduced() ? 0 : scrollY * .002 + performance.now() * .00035
  const gap = width < 700 ? 15 : 19
  context.clearRect(0, 0, width, height)
  for (let y = gap; y < height - gap; y += gap) {
    const row = y / height
    for (let x = gap; x < width - gap; x += gap) {
      const column = x / width
      const first = Math.exp(-((column - (.29 + .09 * Math.sin(row * 5.4 + phase))) ** 2) / .021)
      const second = Math.exp(-((column - (.9 + .055 * Math.sin(row * 7 - phase))) ** 2) / .008)
      const third = .55 * Math.exp(-((row - (.76 + .12 * Math.sin(column * 7 + phase))) ** 2) / .018)
      const strength = Math.min(1, Math.max(first, second, third))
      const radius = .55 + strength * gap * .43
      context.fillStyle = dark ? `rgba(236,239,242,${.32 + strength * .54})` : `rgba(16,20,24,${.46 + strength * .48})`
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    }
  }
}
function loop(now) {
  frame = 0
  if (!visible || document.hidden) return
  if (now-last > 32 || reduced()) { draw(); last = now }
  if (!reduced()) frame = requestAnimationFrame(loop)
}
function schedule() { if (!frame) frame = requestAnimationFrame(loop) }
function resize() {
  if (!canvas.value) return
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.value.width = Math.round(canvas.value.clientWidth * ratio)
  canvas.value.height = Math.round(canvas.value.clientHeight * ratio)
  canvas.value.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0)
  schedule()
}
onMounted(() => {
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.value)
  themeObserver = new MutationObserver(schedule)
  themeObserver.observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] })
  intersectionObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule() })
  intersectionObserver.observe(canvas.value)
  addEventListener('scroll', schedule, { passive:true })
  document.addEventListener('visibilitychange', schedule)
})
onUnmounted(() => {
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  intersectionObserver?.disconnect()
  removeEventListener('scroll', schedule)
  document.removeEventListener('visibilitychange', schedule)
  cancelAnimationFrame(frame)
})
</script>

<template><canvas ref="canvas" class="hero-dot-field" aria-hidden="true"></canvas></template>

<style scoped>
.hero-dot-field { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
</style>
