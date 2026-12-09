<!-- Bencho Heat map · MIT License · https://bencho.dev/licence -->
<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

/* ══ Heat word ════════════════════════════════════════════
   A soft grey word at rest. The hand cools its blurred field,
   opening silver rings where nearby strokes melt together.
   Vue port of Bencho's field → palette method. */
defineProps({ compact: Boolean })
let W = 600, H = 170
const word = 'Folio'
const shown = ref(null)
let base, work, raf = 0, mounted = true, resizeObserver
const hand = { x: W/2, y: H/2, tx: W/2, ty: H/2, power: 0, want: 0 }
const clamp = (v,a,b) => Math.min(b, Math.max(a,v))
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const silverStops = [[0,190],[.2,210],[.45,235],[.7,155],[1,75]]
function silverTone(value) {
  const u=clamp(value/255,0,1)
  let i=0
  while(i<silverStops.length-2 && u>silverStops[i+1][0]) i++
  const [start,a]=silverStops[i], [end,b]=silverStops[i+1]
  const t=clamp((u-start)/(end-start),0,1)
  return a+(b-a)*t
}

/* The blur is a shadow: ctx.filter is not in every Safari.
   Draw off canvas and throw only the blurred shadow back. */
function build() {
  base = document.createElement('canvas'); base.width=W; base.height=H
  work = document.createElement('canvas'); work.width=W; work.height=H
  const g=base.getContext('2d'), off=W*3
  g.fillStyle='#000'; g.fillRect(0,0,W,H)
  const scale=H/170
  g.shadowColor='#fff'; g.shadowBlur=16*scale; g.shadowOffsetX=off
  g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'
  let size=165*scale
  g.font=`800 ${size}px Manrope, system-ui, sans-serif`
  size=Math.min(size,size*(W*.94)/g.measureText(word).width)
  g.font=`800 ${size}px Manrope, system-ui, sans-serif`
  g.fillText(word,W/2-off,H/2+size*.04)
  g.fillText(word,W/2-off,H/2+size*.04)
  g.shadowColor='transparent'; g.shadowBlur=0; g.shadowOffsetX=0
  g.globalAlpha=.46; g.fillText(word,W/2,H/2+size*.04)
  g.globalAlpha=1
  paint()
}

/* The cursor cools the field by multiplication. Outside its soft
   disc the word stays grey; inside it a silver rim and dark core
   emerge from one shared brightness field. */
function paint() {
  if (!shown.value || !base || !work) return
  const g=work.getContext('2d',{willReadFrequently:true})
  g.globalCompositeOperation='source-over'; g.drawImage(base,0,0)
  if (hand.power>.002) {
    const rad=190*(H/170), amt=hand.power*.82
    const cool=g.createRadialGradient(hand.x,hand.y,0,hand.x,hand.y,rad)
    const v=k=>Math.round(255*(1-amt*k))
    cool.addColorStop(0,`rgb(${v(1)},${v(1)},${v(1)})`)
    cool.addColorStop(.5,`rgb(${v(.55)},${v(.55)},${v(.55)})`)
    cool.addColorStop(1,'#fff')
    g.globalCompositeOperation='multiply'; g.fillStyle=cool; g.fillRect(0,0,W,H)
    g.globalCompositeOperation='source-over'
  }
  const src=g.getImageData(0,0,W,H).data
  const target=shown.value.getContext('2d'), image=target.createImageData(W,H), out=image.data
  for (let y=0,i=0;y<H;y++) for (let x=0;x<W;x++,i+=4) {
    const f=src[i], alpha=255*clamp((f-55)/60,0,1)
    if (!alpha) continue
    const d=Math.hypot(x-hand.x,y-hand.y)/(180*(H/170)), t=clamp(1-d,0,1)
    const mix=hand.power*t*t*(3-2*t)
    /* A silver palette keeps the monochrome brief while retaining
       the original's light rim, bright band and dark centre. */
    const silver=silverTone(f)
    out[i]=150*(1-mix)+silver*mix
    out[i+1]=150*(1-mix)+(silver+2)*mix
    out[i+2]=154*(1-mix)+(silver+4)*mix
    out[i+3]=alpha*(1-mix)+255*clamp((f-34)/26,0,1)*mix
  }
  target.putImageData(image,0,0)
}

/* The loop runs only while the hand or heat is moving. */
function run() {
  if (raf || reduced()) return
  const step=()=>{
    hand.x+=(hand.tx-hand.x)*.12; hand.y+=(hand.ty-hand.y)*.12
    hand.power+=(hand.want-hand.power)*.09
    paint()
    const still=Math.abs(hand.want-hand.power)<.005 && Math.abs(hand.tx-hand.x)<.3 && Math.abs(hand.ty-hand.y)<.3
    raf=still || !mounted?0:requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
}
function aim(event) {
  const box=shown.value.getBoundingClientRect()
  hand.tx=clamp((event.clientX-box.left)*W/box.width,0,W)
  hand.ty=clamp((event.clientY-box.top)*H/box.height,0,H)
  hand.want=1; run()
}
function leave(){hand.want=0;run()}
function resize(){
  if(!shown.value)return
  const box=shown.value.getBoundingClientRect()
  const ratio=Math.min(window.devicePixelRatio||1,1.5)
  W=Math.max(1,Math.round(box.width*ratio));H=Math.max(1,Math.round(box.height*ratio))
  shown.value.width=W;shown.value.height=H
  hand.x=hand.tx=W/2;hand.y=hand.ty=H/2
  build()
}
onMounted(async()=>{
  try { await document.fonts.load('800 150px Manrope') } catch { /* Fallback remains a word. */ }
  if(mounted){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(shown.value);resize()}
})
onUnmounted(()=>{mounted=false;resizeObserver?.disconnect();if(raf)cancelAnimationFrame(raf)})
</script>

<template>
  <span class="heat-map" :class="{'heat-compact':compact}" aria-hidden="true" @pointerenter="aim" @pointermove="aim" @pointerleave="leave">
    <canvas ref="shown" class="heat-canvas"></canvas><span class="heat-fallback">Folio</span>
  </span>
</template>

<style scoped>
.heat-map{position:relative;display:block;width:100%;max-width:100%;aspect-ratio:600/170;overflow:hidden;user-select:none}
.heat-canvas{position:relative;z-index:1;display:block;width:100%;height:100%}
.heat-fallback{position:absolute;inset:0;display:grid;place-items:center;color:#96969a;font:800 clamp(48px,15vw,150px)/1 Manrope,sans-serif;letter-spacing:-.07em}
.heat-canvas:not([width]){opacity:0}.heat-canvas[width]+.heat-fallback{opacity:0}
.heat-compact{width:104px;flex:none}.heat-compact .heat-fallback{font-size:21px}
@media(prefers-reduced-motion:reduce){.heat-map{pointer-events:none}}
</style>
