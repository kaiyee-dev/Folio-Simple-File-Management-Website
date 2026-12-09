<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let resizeObserver, observer, frame = 0, visible = false
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function draw() {
  frame = 0
  if (!canvas.value) return
  const width = canvas.value.clientWidth
  const height = canvas.value.clientHeight
  const context = canvas.value.getContext('2d')
  const phase = reduced() ? 0 : scrollY * .007
  context.clearRect(0, 0, width, height)
  for (let x = 6; x < width; x += 13) {
    const curve = Math.sin(x * .016 + phase) * height * .23 + Math.sin(x * .031 - phase * .55) * height * .08
    for (let row = -4; row <= 4; row++) {
      const y = height * .52 + curve + row * 10
      if (y < 0 || y > height) continue
      const edge = 1 - Math.abs(row) / 5
      const shimmer = .72 + .28 * Math.sin(x * .08 + row * 2.3 + phase)
      context.fillStyle = `rgba(240,243,245,${(.24 + edge * .65) * shimmer})`
      context.beginPath()
      context.arc(x, y, 1.4 + edge * 2.1, 0, Math.PI * 2)
      context.fill()
    }
  }
}
function schedule() { if (visible && !frame) frame = requestAnimationFrame(draw) }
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
  observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) schedule() })
  observer.observe(canvas.value)
  addEventListener('scroll', schedule, { passive: true })
})
onUnmounted(() => {
  resizeObserver?.disconnect()
  observer?.disconnect()
  removeEventListener('scroll', schedule)
  cancelAnimationFrame(frame)
})
</script>

<template><canvas ref="canvas" class="closing-wave" aria-hidden="true"></canvas></template>

<style scoped>
.closing-wave { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
</style>
