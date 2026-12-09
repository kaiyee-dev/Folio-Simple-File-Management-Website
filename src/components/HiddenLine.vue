<!-- Lucian UX/UI Prompt #346 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#346 -->
<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
const props = defineProps({ language: { type: String, default: 'en' } })
const root = ref(null), reveal = ref(null), ring = ref(null), full = ref(false)
const lines = () => props.language === 'zh' ? [['每一个想法','都有一个','开始的地方'],['把它写下来','让灵感','慢慢发光']] : [['Every idea','has a place','to begin'],['Put it in words','and let it','come alive']]
const state = { x:170,y:170,sx:170,sy:170,vx:0,vy:0,r:0,target:0,raf:0,last:0 }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function frame(now) {
  state.raf=0
  const dt=Math.min(.033,Math.max(0,(now-state.last)/1000));state.last=now
  if(reduced()){state.sx=state.x;state.sy=state.y;state.r=state.target}
  else{state.vx+=((state.x-state.sx)*260-state.vx*24)*dt;state.vy+=((state.y-state.sy)*260-state.vy*24)*dt;state.sx+=state.vx*dt;state.sy+=state.vy*dt;state.r+=(state.target-state.r)*Math.min(1,dt*(full.value?5:12))}
  const speed=Math.min(1,Math.hypot(state.vx,state.vy)/1600),angle=Math.atan2(state.vy,state.vx),rx=state.r*(1+speed*.35*Math.abs(Math.cos(angle))),ry=state.r*(1+speed*.35*Math.abs(Math.sin(angle)))
  reveal.value?.style.setProperty('--x',`${state.sx}px`);reveal.value?.style.setProperty('--y',`${state.sy}px`);reveal.value?.style.setProperty('--rx',`${rx}px`);reveal.value?.style.setProperty('--ry',`${ry}px`)
  if(ring.value){ring.value.style.width=`${rx*2}px`;ring.value.style.height=`${ry*2}px`;ring.value.style.transform=`translate(${state.sx-rx}px,${state.sy-ry}px)`;ring.value.style.opacity=!full.value&&state.r>4?'1':'0'}
  if(Math.abs(state.x-state.sx)+Math.abs(state.y-state.sy)>.3||Math.abs(state.target-state.r)>.3||Math.hypot(state.vx,state.vy)>2)state.raf=requestAnimationFrame(frame)
}
function kick(){if(!state.raf){state.last=performance.now();state.raf=requestAnimationFrame(frame)}}
function move(event){const b=root.value.getBoundingClientRect(),k=root.value.offsetWidth/(b.width||1);state.x=(event.clientX-b.left)*k;state.y=(event.clientY-b.top)*k;if(!state.target&&!full.value){state.sx=state.x;state.sy=state.y}if(!full.value)state.target=66;kick()}
function leave(){if(!full.value){state.target=0;kick()}}
function toggle(event){full.value=!full.value;if(event.detail)move(event);state.target=full.value?Math.hypot(root.value.offsetWidth,root.value.offsetHeight):66;kick()}
function focus(){if(!full.value){state.x=state.sx=root.value.offsetWidth/2;state.y=state.sy=root.value.offsetHeight/2;state.target=66;kick()}}
watch(()=>props.language,()=>{full.value=false;state.target=0;kick()})
onMounted(()=>kick());onUnmounted(()=>cancelAnimationFrame(state.raf))
</script>
<template><div ref="root" class="u346" @pointermove="move" @pointerleave="leave"><div class="u346-l u346-a" aria-hidden="true"><span v-for="line in lines()[0]" :key="line">{{ line }}</span></div><div ref="reveal" class="u346-l u346-b" aria-hidden="true"><span v-for="line in lines()[1]" :key="line">{{ line }}</span></div><div ref="ring" class="u346-ring" aria-hidden="true"></div><button type="button" class="u346-hit" :aria-label="language === 'zh' ? '寻找隐藏文字，按下显示全部' : 'Find the hidden sentence, press to reveal it all'" :aria-description="lines()[1].join(' ')" :aria-pressed="full" @click="toggle" @focus="focus" @blur="leave"></button></div></template>
<style scoped>
.u346{--ux-line:var(--line);--ux-shadow-strong:var(--shadow);position:relative;width:100%;min-height:340px;overflow:hidden;border-radius:30px;background:linear-gradient(145deg,#e9d9d9,#d7d6da);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong);cursor:none}.u346-l{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:30px 26px;font:900 clamp(34px,5vw,56px)/1.06 'DM Sans',sans-serif;letter-spacing:-.04em;pointer-events:none}.u346-a{color:#262126}.u346-b{background:#282126;color:#f6e9e4;clip-path:ellipse(var(--rx,0px) var(--ry,0px) at var(--x,170px) var(--y,170px))}.u346-b span:nth-child(2n){color:#e9abb7}.u346-hit{position:absolute;inset:0;width:100%;border:0;border-radius:inherit;background:transparent;cursor:none}.u346-hit:focus-visible{outline:2px solid #ae6f80;outline-offset:-6px}.u346-ring{position:absolute;left:0;top:0;border-radius:50%;box-shadow:0 0 0 1.5px #d899a9;pointer-events:none;opacity:0;transition:opacity .2s}:global([data-theme='dark']) .u346{background:linear-gradient(145deg,#262025,#382d31)}:global([data-theme='dark']) .u346-a{color:#f5e9e6}:global([data-theme='dark']) .u346-b{background:#f1dad7;color:#282126}:global([data-theme='dark']) .u346-b span:nth-child(2n){color:#8d556b}@media(prefers-reduced-motion:reduce){.u346 *{transition:none!important}}
</style>
