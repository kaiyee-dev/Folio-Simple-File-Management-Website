<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({ segments: { type: Array, required: true } })
const root = ref(null)
const chunks = computed(() => props.segments.flatMap(({ text, accent = false }) => {
  const pieces = /[\u3400-\u9fff]/.test(text) ? Array.from(text) : (text.match(/\S+\s*/g) || [])
  return pieces.map(piece => ({ text: piece, accent }))
}))
let frame = 0
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function update() {
  frame = 0
  if (!root.value) return
  const items = root.value.querySelectorAll('[data-light-token]')
  if (reduced()) { items.forEach(item => { item.style.opacity = '1' }); return }
  const rect = root.value.getBoundingClientRect()
  const progress = Math.max(0, Math.min(1, (innerHeight * .92 - rect.top) / (innerHeight * .46 + rect.height * .35)))
  items.forEach((item, index) => {
    const lit = Math.max(0, Math.min(1, progress * items.length - index))
    item.style.opacity = String(.32 + lit * .68)
  })
}
function schedule() { if (!frame) frame = requestAnimationFrame(update) }
watch(chunks, () => nextTick(schedule))
onMounted(() => { update(); addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule) })
onUnmounted(() => { removeEventListener('scroll', schedule); removeEventListener('resize', schedule); cancelAnimationFrame(frame) })
</script>

<template>
  <span ref="root" class="scroll-light" role="text" :aria-label="segments.map(part => part.text).join('')"><template v-for="(chunk, index) in chunks" :key="index"><em v-if="chunk.accent" data-light-token>{{ chunk.text }}</em><span v-else data-light-token>{{ chunk.text }}</span></template></span>
</template>

<style scoped>
.scroll-light [data-light-token] { transition: opacity .18s linear; }
@media (prefers-reduced-motion: reduce) { .scroll-light [data-light-token] { opacity: 1 !important; } }
</style>
