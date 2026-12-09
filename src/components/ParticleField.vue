<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let observer, resizeObserver, themeObserver, frame = 0, visible = false, dots = []
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function resize() {
  if (!canvas.value) return
  const width = canvas.value.clientWidth, height = canvas.value.clientHeight
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.value.width = Math.round(width * ratio)
  canvas.value.height = Math.round(height * ratio)
  canvas.value.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0)
  const columns = Math.ceil(width / 26)
  dots = Array.from({ length: columns * 6 }, (_, index) => ({
    x: (index % columns) * 26 + 8,
    y: Math.floor(index / columns) * 26 + 8,
    phase: Math.sin(index * 78.233) * Math.PI,
    speed: .7 + (index % 7) * .12
  }))
  draw()
}
function draw() {
  frame = 0
  if (!canvas.value) return
  const context = canvas.value.getContext('2d')
  const width = canvas.value.clientWidth, height = canvas.value.clientHeight
  context.clearRect(0, 0, width, height)
  const dark = document.documentElement.dataset.theme === 'dark'
  const position = reduced() ? 0 : scrollY
  for (const dot of dots) {
    const wave = Math.sin(position * .026 * dot.speed + dot.phase + dot.x * .018)
    const rise = reduced() ? 0 : Math.sin(position * .031 + dot.phase) * 8
    const fade = Math.max(0, Math.min(1, (dot.y / height) * 1.2))
    context.fillStyle = dark ? `rgba(225,229,233,${(.22 + .38 * (wave + 1) / 2) * fade})` : `rgba(60,69,78,${(.20 + .38 * (wave + 1) / 2) * fade})`
    context.beginPath()
    context.arc(dot.x, dot.y + rise, 5.5 + 2.5 * (wave + 1), 0, Math.PI * 2)
    context.fill()
  }
}
function schedule() { if (visible && !frame) frame = requestAnimationFrame(draw) }
onMounted(() => {
  resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas.value)
  observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    if (visible) schedule()
    if (!visible) { cancelAnimationFrame(frame); frame = 0 }
  }); observer.observe(canvas.value)
  themeObserver = new MutationObserver(schedule)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  addEventListener('scroll', schedule, { passive: true })
})
onUnmounted(() => { observer?.disconnect(); resizeObserver?.disconnect(); themeObserver?.disconnect(); removeEventListener('scroll', schedule); cancelAnimationFrame(frame) })
</script>

<template><canvas ref="canvas" class="particle-field" aria-hidden="true"></canvas></template>

<style scoped>
.particle-field { position:absolute; inset:auto 0 0; width:100%; height:156px; pointer-events:none; }
</style>
