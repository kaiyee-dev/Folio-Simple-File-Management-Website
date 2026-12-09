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
  for (let x = 0, column = 0; x < width; x += 11, column++) {
    const boundary = 69 + Math.sin(column * .37) * 19 + Math.sin(column * .87) * 15
    for (let y = 0, row = 0; y < 180; y += 11, row++) {
      const chance = noise(column * 17 + row * 31)
      if (y < 100 && (y > boundary || (y > boundary - 28 && chance > .77))) {
        context.fillStyle = silver
      } else if (y >= 100 && chance < .33 * Math.exp(-(y - 100) / 23)) {
        context.fillStyle = '#101113'
      } else continue
      const size = chance > .91 ? 6 : 11
      context.fillRect(x, y, size, size)
    }
  }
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
