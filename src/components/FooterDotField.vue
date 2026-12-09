<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

/* The same 26px circular grid as ParticleField below “Make space”.
   Large silver dots gather on the dark closing section and smaller
   charcoal dots disperse into the silver footer. Scroll gives both
   halves the same gentle wave as the hero's dots. */
const canvas = ref(null)
let resizeObserver, intersectionObserver, frame = 0, visible = false
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const noise = value => {
  const result = Math.sin(value * 78.233) * 43758.5453
  return result - Math.floor(result)
}

function draw() {
  frame = 0
  if (!canvas.value) return
  const width = canvas.value.clientWidth
  const height = canvas.value.clientHeight
  const context = canvas.value.getContext('2d')
  const silver = getComputedStyle(canvas.value.parentElement).backgroundColor
  const gap = 26
  /* The closing ground continues 70px into the footer. At this seam
     the silver circles overlap, hiding a straight color boundary. */
  const seam = 202
  const movement = reduced() ? 0 : scrollY * .026
  context.clearRect(0, 0, width, height)

  for (let row = 0, y = 8; y < height; row++, y += gap) {
    for (let column = 0, x = 8; x < width; column++, x += gap) {
      const seed = row * 173 + column * 37
      const wave = Math.sin(movement + x * .018 + noise(seed) * Math.PI * 2)
      const rise = reduced() ? 0 : wave * 4
      const shifted = y + rise
      const distance = shifted - seam
      /* Dots grow into a continuous silver edge before the page
         changes ground, then dark dots shrink out of that ground. */
      const radius = distance < 0
        ? clamp((distance + 110) / 110, 0, 1) * gap * .72
        : clamp(1 - distance / 110, 0, 1) * gap * .46
      if (radius < .6) continue
      context.globalAlpha = distance < 0 ? .66 + .34 * clamp((distance + 70) / 70, 0, 1) : .56 * clamp(1 - distance / 110, 0, 1)
      context.fillStyle = distance < 0 ? silver : '#101113'
      context.beginPath()
      context.arc(x, shifted, radius, 0, Math.PI * 2)
      context.fill()
    }
  }
  context.globalAlpha = 1
}
function schedule() { if (visible && !frame) frame = requestAnimationFrame(draw) }
function resize() {
  if (!canvas.value) return
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.value.width = Math.round(canvas.value.clientWidth * ratio)
  canvas.value.height = Math.round(canvas.value.clientHeight * ratio)
  canvas.value.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0)
  draw()
}
onMounted(() => {
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.value)
  intersectionObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule() })
  intersectionObserver.observe(canvas.value)
  addEventListener('scroll', schedule, { passive: true })
})
onUnmounted(() => { resizeObserver?.disconnect(); intersectionObserver?.disconnect(); removeEventListener('scroll', schedule); cancelAnimationFrame(frame) })
</script>

<template><canvas ref="canvas" class="footer-dot-field" aria-hidden="true"></canvas></template>

<style scoped>
.footer-dot-field { position:absolute; top:-132px; left:0; width:100%; height:330px; pointer-events:none; }
</style>
