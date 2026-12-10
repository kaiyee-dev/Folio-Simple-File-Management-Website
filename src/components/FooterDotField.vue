<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

/* Match the hero's 26px grid, six rows, scroll wave, rise, fade and radius.
   The footer crosses from the page ground to charcoal, so each dot changes tone
   gradually with its row while keeping the hero's motion. */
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
  const position = reduced() ? 0 : scrollY
  const dark = document.documentElement.dataset.theme === 'dark'

  for (const dot of dots) {
    const wave = Math.sin(position * .026 * dot.speed + dot.phase + dot.x * .018)
    const rise = reduced() ? 0 : Math.sin(position * .031 + dot.phase) * 8
    const fade = Math.max(0, Math.min(1, (dot.y / height) * 1.2))
    const tone = Math.max(0, Math.min(1, dot.y / height))
    const red = dark ? 225 : Math.round(60 + (225 - 60) * tone)
    const green = dark ? 229 : Math.round(69 + (229 - 69) * tone)
    const blue = dark ? 233 : Math.round(78 + (233 - 78) * tone)
    context.fillStyle = `rgba(${red},${green},${blue},${(.20 + .38 * (wave + 1) / 2) * fade})`
    context.beginPath()
    context.arc(dot.x, dot.y + rise, 5.5 + 2.5 * (wave + 1), 0, Math.PI * 2)
    context.fill()
  }
}

function schedule() { if (visible && !frame) frame = requestAnimationFrame(draw) }
onMounted(() => {
  resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas.value)
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) schedule()
    if (!visible) { cancelAnimationFrame(frame); frame = 0 }
  }); observer.observe(canvas.value)
  themeObserver = new MutationObserver(schedule)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  addEventListener('scroll', schedule, { passive: true })
})
onUnmounted(() => { observer?.disconnect(); resizeObserver?.disconnect(); themeObserver?.disconnect(); removeEventListener('scroll', schedule); cancelAnimationFrame(frame) })
</script>

<template><canvas ref="canvas" class="footer-dot-field" aria-hidden="true"></canvas></template>

<style scoped>
.footer-dot-field { position:absolute; top:-78px; left:0; width:100%; height:156px; pointer-events:none; background:linear-gradient(180deg,var(--bg) 0%,var(--bg) 12%,#101113 88%,#101113 100%); }
</style>
