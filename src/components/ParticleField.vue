<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let observer, resizeObserver, frame = 0, visible = false, dots = []
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function resize() {
  if (!canvas.value) return
  const width = canvas.value.clientWidth, height = canvas.value.clientHeight
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.value.width = Math.round(width * ratio)
  canvas.value.height = Math.round(height * ratio)
  canvas.value.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0)
  const columns = Math.ceil(width / 19)
  dots = Array.from({ length: columns * 6 }, (_, index) => ({
    x: (index % columns) * 19 + 8,
    y: Math.floor(index / columns) * 18 + 8,
    phase: Math.random() * Math.PI * 2,
    speed: .5 + Math.random() * 1.2
  }))
  draw(0)
}
function draw(time) {
  if (!canvas.value) return
  const context = canvas.value.getContext('2d')
  const width = canvas.value.clientWidth, height = canvas.value.clientHeight
  context.clearRect(0, 0, width, height)
  const dark = document.documentElement.dataset.theme === 'dark'
  for (const dot of dots) {
    const wave = Math.sin(time * .0012 * dot.speed + dot.phase + dot.x * .015)
    const rise = reduced() ? 0 : Math.sin(time * .0007 + dot.phase) * 4
    const fade = Math.max(0, Math.min(1, (dot.y / height) * 1.2))
    context.fillStyle = dark ? `rgba(225,229,233,${(.18 + .28 * (wave + 1) / 2) * fade})` : `rgba(60,69,78,${(.15 + .25 * (wave + 1) / 2) * fade})`
    context.beginPath()
    context.arc(dot.x, dot.y + rise, 2.5 + 1.5 * (wave + 1), 0, Math.PI * 2)
    context.fill()
  }
  if (visible && !reduced()) frame = requestAnimationFrame(draw)
}
onMounted(() => {
  resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas.value)
  observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    if (visible && !frame) frame = requestAnimationFrame(draw)
    if (!visible) { cancelAnimationFrame(frame); frame = 0 }
  }); observer.observe(canvas.value)
})
onUnmounted(() => { observer?.disconnect(); resizeObserver?.disconnect(); cancelAnimationFrame(frame) })
</script>

<template><canvas ref="canvas" class="particle-field" aria-hidden="true"></canvas></template>

<style scoped>
.particle-field { position:absolute; inset:auto 0 0; width:100%; height:108px; pointer-events:none; }
</style>
