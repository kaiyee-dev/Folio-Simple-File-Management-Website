<!-- Bencho Voice note · MIT License · https://bencho.dev/licence · Vue adaptation with real MediaRecorder audio -->
<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'

/* One bar per 70 ms sample. The wave shows real microphone levels, not
   stand-in syllables; the clip is persisted by the parent with the note. */
const props = defineProps({ modelValue: { type: String, default: '' }, language: { type: String, default: 'en' } })
const emit = defineEmits(['update:modelValue', 'recording'])
const phase = ref('idle'), elapsed = ref(0), levels = ref([]), error = ref('')
const audio = ref(null), playing = ref(false), progress = ref(0), duration = ref(0)
let stream, recorder, context, analyser, source, timer, started = 0, chunks = []
const hasClip = computed(() => Boolean(props.modelValue))
const label = (en, zh) => props.language === 'zh' ? zh : en
const fmt = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
const bars = computed(() => Array.from({ length: 28 }, (_, i) => levels.value[Math.max(0, levels.value.length - 28 + i)] || .04))

function cleanup() {
  clearInterval(timer)
  source?.disconnect(); analyser?.disconnect()
  context?.close().catch(() => {})
  stream?.getTracks().forEach(track => track.stop())
  source = analyser = context = stream = null
}
function blobData(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Audio could not be read.'))
    reader.readAsDataURL(blob)
  })
}
async function start() {
  if (phase.value !== 'idle') return
  error.value = ''
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    error.value = label('Recording is not supported in this browser.', '此浏览器不支持录音。'); return
  }
  phase.value = 'asking'
  emit('recording', true)
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(type => MediaRecorder.isTypeSupported(type))
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
    context = new AudioContext()
    source = context.createMediaStreamSource(stream)
    analyser = context.createAnalyser(); analyser.fftSize = 512
    source.connect(analyser)
    const samples = new Uint8Array(analyser.fftSize)
    chunks = []; levels.value = []; elapsed.value = 0
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || 'audio/webm' })
      cleanup(); phase.value = 'processing'
      if (blob.size < 100) { phase.value = 'idle'; emit('recording', false); return }
      try {
        const data = await blobData(blob)
        if (data.length > 750000) throw new Error(label('Recording is too large. Keep it under 30 seconds.', '录音过大，请控制在 30 秒内。'))
        emit('update:modelValue', data)
      } catch (err) { error.value = err.message }
      finally { phase.value = 'idle'; emit('recording', false) }
    }
    recorder.start(250); started = performance.now(); phase.value = 'rec'; emit('recording', true)
    timer = setInterval(() => {
      const data = new Uint8Array(analyser.fftSize)
      analyser.getByteTimeDomainData(data)
      let sum = 0
      for (const value of data) sum += ((value - 128) / 128) ** 2
      const level = Math.min(1, Math.sqrt(sum / data.length) * 3)
      levels.value = [...levels.value.slice(-63), Math.max(.04, level)]
      elapsed.value = performance.now() - started
      if (elapsed.value >= 30000) stop()
    }, 70)
  } catch {
    cleanup(); phase.value = 'idle'; emit('recording', false)
    error.value = label('Microphone access was not granted.', '未获得麦克风使用权限。')
  }
}
function stop() { if (phase.value === 'rec' && recorder?.state === 'recording') recorder.stop() }
function discard() { if (phase.value === 'rec') { recorder.onstop = () => cleanup(); recorder.stop(); phase.value = 'idle'; emit('recording', false) } else { emit('update:modelValue', ''); levels.value = [] } }
function togglePlay() { if (!audio.value) return; if (audio.value.paused) audio.value.play(); else audio.value.pause() }
function seek(event) {
  if (!audio.value?.duration) return
  const box = event.currentTarget.getBoundingClientRect()
  audio.value.currentTime = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * audio.value.duration
}
watch(() => props.modelValue, async value => {
  if (!value) { progress.value = 0; playing.value = false; levels.value = []; duration.value = 0; return }
  /* Rebuild the 28 visible bars from the saved audio itself after reload. */
  try {
    const bytes = Uint8Array.from(atob(value.split(',')[1]), char => char.charCodeAt(0))
    const decoder = new AudioContext()
    const decoded = await decoder.decodeAudioData(bytes.buffer)
    const samples = decoded.getChannelData(0), chunk = Math.max(1, Math.floor(samples.length / 28))
    levels.value = Array.from({ length: 28 }, (_, i) => {
      let sum = 0, count = 0
      for (let j = i * chunk; j < Math.min(samples.length, (i + 1) * chunk); j += 16) { sum += samples[j] ** 2; count++ }
      return Math.max(.04, Math.min(1, Math.sqrt(sum / Math.max(1, count)) * 3))
    })
    decoder.close()
  } catch { levels.value = [] }
}, { immediate: true })
onUnmounted(() => { if (recorder?.state === 'recording') { recorder.onstop = null; recorder.stop() } cleanup(); emit('recording', false) })
</script>

<template>
  <div class="voice-note">
    <div class="voice-pill" :class="{ recording: phase === 'rec', clipped: hasClip }">
      <template v-if="phase === 'rec'"><span class="voice-dot" aria-hidden="true"></span><span class="voice-time">{{ fmt(elapsed) }}</span><div class="voice-wave" aria-hidden="true"><i v-for="(level, i) in bars" :key="i" :style="{ height: `${4 + level * 28}px` }"></i></div><button type="button" @click="stop">{{ label('Stop', '停止') }}</button></template>
      <template v-else-if="hasClip"><button type="button" class="voice-play" :aria-label="playing ? label('Pause recording', '暂停录音') : label('Play recording', '播放录音')" @click="togglePlay">{{ playing ? 'Ⅱ' : '▶' }}</button><button type="button" class="voice-wave voice-scrub" :aria-label="label('Seek recording', '调整播放位置')" @click="seek"><i v-for="(level, i) in bars" :key="i" :style="{ height: `${4 + level * 28}px`, opacity: progress * 28 >= i ? 1 : .35 }"></i></button><span class="voice-time">{{ fmt(duration * 1000) }}</span><button type="button" class="voice-discard" :aria-label="label('Discard recording', '删除录音')" @click="discard">×</button></template>
      <button v-else type="button" class="voice-start" :disabled="phase === 'asking' || phase === 'processing'" @click="start"><span aria-hidden="true">●</span>{{ phase === 'asking' ? label('Allow microphone…', '等待麦克风…') : phase === 'processing' ? label('Preparing audio…', '正在处理录音…') : label('Record voice', '录制语音') }}</button>
    </div>
    <audio ref="audio" :src="modelValue || undefined" preload="metadata" @loadedmetadata="duration = $event.target.duration || 0" @timeupdate="progress = $event.target.duration ? $event.target.currentTime / $event.target.duration : 0" @play="playing = true" @pause="playing = false" @ended="playing = false"></audio>
    <p class="voice-hint">{{ phase === 'rec' ? label('Recording real audio · maximum 30 seconds', '正在录制真实语音 · 最长 30 秒') : label('Saved with this file when you press Save.', '点击保存后，语音会随文件保存。') }}</p>
    <p v-if="error" class="voice-error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
/* The capsule and bars retain Bencho's 56px geometry and 70ms sampling rhythm. */
.voice-note{--fill-slab:var(--button);--fill-on:var(--button-ink);--font-ui:'DM Sans',sans-serif;--ink-3:var(--muted);margin-top:25px}
.voice-pill{display:flex;align-items:center;justify-content:center;gap:11px;width:min(100%,300px);min-height:56px;padding:6px 10px;border-radius:28px;background:var(--fill-slab);color:var(--fill-on);font:600 14px var(--font-ui);transition:width 420ms cubic-bezier(.3,1.28,.4,1),border-radius 420ms}
.voice-pill button{border:0;background:transparent;color:inherit;font:inherit}
.voice-start{display:flex;align-items:center;gap:10px;min-height:40px}.voice-start span{font-size:14px}.voice-pill.recording{width:min(100%,320px)}.voice-dot{width:9px;height:9px;flex:none;border-radius:50%;background:#d67b82;animation:voice-blink 1s infinite}.voice-time{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:12px}.voice-wave{display:flex;flex:1;align-items:center;justify-content:space-between;gap:2px;height:32px;min-width:60px;padding:0}.voice-wave i{flex:1;max-width:3px;min-width:2px;border-radius:2px;background:currentColor;transition:height 160ms linear}.voice-scrub{cursor:ew-resize}.voice-play{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:50%;background:var(--fill-on)!important;color:var(--fill-slab)!important}.voice-discard{font-size:22px!important}.voice-hint,.voice-error{margin:8px 0 0;color:var(--ink-3);font-size:12px}.voice-error{color:#c66d77}@keyframes voice-blink{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.voice-pill,.voice-wave i{transition:none}.voice-dot{animation:none}}
</style>
