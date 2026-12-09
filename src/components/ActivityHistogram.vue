<!-- Lucian UX/UI Prompt #164 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#164 -->
<script setup>
import { computed, ref } from 'vue'
const props = defineProps({ notes: { type: Array, default: () => [] }, language: { type: String, default: 'en' } })
const count = ref(4)
const opened = computed(() => props.notes.reduce((sum, note) => sum + (note.openCount || 0), 0))
const edits = computed(() => props.notes.reduce((sum, note) => sum + (note.editCount || 0), 0))
/* Rebin actual per-file activity into 4, 8, or 12 buckets; the busiest
   range is called out. The sample response times were gallery-only data. */
const samples = computed(() => props.notes.map(note => (note.openCount || 0) + (note.editCount || 0)))
const upper = computed(() => Math.max(1, ...samples.value))
const bins = computed(() => {
  const result = Array(count.value).fill(0)
  for (const value of samples.value) result[Math.min(count.value - 1, Math.floor(value / (upper.value + 1) * count.value))]++
  return result
})
const max = computed(() => Math.max(1, ...bins.value))
const top = computed(() => bins.value.indexOf(Math.max(...bins.value)))
const range = index => `${Math.floor(index * (upper.value + 1) / count.value)}–${Math.max(0, Math.ceil((index + 1) * (upper.value + 1) / count.value) - 1)}`
</script>
<template><section class="u164" :aria-label="language === 'zh' ? '文件活动统计' : 'File activity'">
  <div class="activity-totals"><div><strong>{{ notes.length }}</strong><span>{{ language === 'zh' ? '现有文件' : 'Files' }}</span></div><div><strong>{{ opened }}</strong><span>{{ language === 'zh' ? '打开次数' : 'Opens' }}</span></div><div><strong>{{ edits }}</strong><span>{{ language === 'zh' ? '修改次数' : 'Edits' }}</span></div></div>
  <p class="activity-caption">{{ language === 'zh' ? '每个文件的打开与修改次数' : 'Opens + edits per file' }}</p>
  <div class="hist" :aria-label="language === 'zh' ? '活动分布直方图' : 'Activity distribution histogram'"><div v-for="(value, i) in bins" :key="`${count}-${i}`" class="bin" :title="`${range(i)}: ${value}`"><div class="bar" :style="{ height: `${Math.max(3, value / max * 130)}px` }"><b v-if="value">{{ value }}</b></div></div></div>
  <div class="axis"><small>0</small><small>{{ upper }}+</small></div>
  <div class="controls" role="group" :aria-label="language === 'zh' ? '直方图分组数' : 'Number of histogram bins'"><button v-for="n in [4,8,12]" :key="n" type="button" :aria-pressed="count === n" @click="count = n">{{ n }} {{ language === 'zh' ? '组' : 'bins' }}</button></div>
  <p class="status" aria-live="polite">{{ language === 'zh' ? '最多活动的区间' : 'Busiest range' }} <b>{{ range(top) }}</b> · {{ bins[top] }} {{ language === 'zh' ? '个文件' : 'files' }}</p>
</section></template>
<style scoped>
.u164{--ux-ink:var(--ink);--ux-ink-2:var(--muted);--ux-line-2:var(--line);--ux-surface:var(--surface);--ux-surface-3:var(--surface-alt);--ux-accent:var(--ink);--ux-ease:cubic-bezier(.2,.8,.2,1);width:100%;padding:24px 0;color:var(--ux-ink);font-size:13px}.activity-totals{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.activity-totals div{display:flex;flex-direction:column;gap:5px}.activity-totals strong{font:700 clamp(26px,3vw,40px)/1 'DM Sans',sans-serif;letter-spacing:-.05em}.activity-totals span,.activity-caption,.status{color:var(--ux-ink-2);font-size:12px}.activity-caption{margin:25px 0 4px}.hist{height:155px;display:flex;align-items:end;gap:4px;border-bottom:1px solid var(--ux-line-2)}.bin{flex:1;height:100%;display:flex;align-items:end}.bar{position:relative;width:100%;max-height:100%;border-radius:5px 5px 0 0;background:linear-gradient(180deg,#d6b9b2,#9d9397 50%,#706c72);animation:u164-grow .5s var(--ux-ease);transform-origin:50% 100%;transition:height .45s var(--ux-ease)}.bar b{position:absolute;top:-20px;width:100%;text-align:center;font-size:11px;color:var(--ux-ink)}.axis{display:flex;justify-content:space-between;margin-top:9px;color:var(--ux-ink-2)}.controls{display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin-top:12px}.controls button{min-height:40px;padding:6px 12px;border:1px solid var(--ux-line-2);border-radius:10px;background:transparent;color:var(--ux-ink);font-size:12px;transition:background .2s,transform .3s var(--ux-ease)}.controls button[aria-pressed=true]{background:var(--ux-surface-3);border-color:var(--ux-accent)}.controls button:active{transform:scale(.97)}.status{text-align:center;line-height:1.5}.status b{color:var(--ux-ink)}@keyframes u164-grow{from{transform:scaleY(.2)}to{transform:scaleY(1)}}@media(prefers-reduced-motion:reduce){.u164 *{animation:none!important;transition:none!important}}
</style>
