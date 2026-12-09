<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)
let resizeObserver
const noise = value => {
  const result = Math.sin(value * 127.1) * 43758.5453
  return result - Math.floor(result)
}
function draw() {
  if (!canvas.value) return
  const width = canvas.value.clientWidth
  const context = canvas.value.getContext('2d')
  const silver = getComputedStyle(canvas.value.parentElement).backgroundColor
  context.clearRect(0, 0, width, 180)
  const gap = width < 700 ? 14 : 18
  for (let x = gap / 2, column = 0; x < width; x += gap, column++) {
    const boundary = 86 + Math.sin(column * .24) * 15 + Math.sin(column * .51) * 8
    for (let y = gap / 2, row = 0; y < 180; y += gap, row++) {
      const chance = noise(column * 17 + row * 31)
      const depth = y - boundary
      const size = Math.max(.6, Math.min(gap * .4, (depth > 0 ? (75 - depth) / 16 : (depth + 65) / 16) + chance * 1.5))
      if (depth < -46 || depth > 65 || size < .8) continue
      context.fillStyle = depth < 0 ? silver : '#101113'
      context.globalAlpha = depth < 0 ? Math.min(1, (depth + 48) / 25) : Math.min(.8, (65 - depth) / 65)
      context.beginPath()
      context.arc(x, y, size, 0, Math.PI * 2)
      context.fill()
    }
  }
  context.globalAlpha = 1
}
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
})
onUnmounted(() => resizeObserver?.disconnect())
</script>

<template><canvas ref="canvas" class="footer-pixel-field" aria-hidden="true"></canvas></template>

<style scoped>
.footer-pixel-field { position:absolute; top:-100px; left:0; width:100%; height:180px; pointer-events:none; }
</style>
