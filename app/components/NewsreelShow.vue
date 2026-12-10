<script setup lang="ts">
import * as site from '~/data/site'
import { MARCH, reel } from '~/newsreel/reel'

// The film itself, loaded only when someone plays it. Newsreel.client.vue owns the stage around it (Mute, Skip) and
// the volume everything here plays through.
const props = defineProps<{ out: GainNode | null; hold: number }>()
const emit = defineEmits<{ done: [] }>()

const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
const { shots, length, music } = reel(site, date)
const plates = shots.filter((s) => s.plate) // all mounted from the start, so each is loaded before its story
const SIZES = '(orientation: portrait) 100vw, 133vh'
const i = ref(0)
const shot = computed(() => shots[i.value]!)
const head = ref<HTMLElement>()
const progress = ref<HTMLElement>()

// The clock stops while the tab is hidden, and the sound with it.
let t0 = 0
let hiddenAt = 0
let raf = 0
// A held frame past the end is the last frame, not the end of the film.
const now = () => (props.hold >= 0 ? Math.min(props.hold, shots.at(-1)!.at) : ((hiddenAt || performance.now()) - t0) / 1000)
function onVisible() {
  if (document.hidden) hiddenAt ||= performance.now()
  else if (hiddenAt) {
    t0 += performance.now() - hiddenAt
    hiddenAt = 0
  }
  // Asked for every time, so the last change of the tab wins even when it flips quickly.
  const ctx = props.out?.context as AudioContext | undefined
  if (ctx && ctx.state !== 'closed') (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {})
}

function frame() {
  const t = now()
  if (t >= length) return emit('done') // the last shot, the bare lamp, stays up while the stage fades
  let n = 0
  while (n < shots.length - 1 && t >= shots[n]!.at + shots[n]!.dur) n++
  i.value = n
  if (progress.value) progress.value.style.transform = `scaleX(${t / length})`
  if (props.hold < 0) raf = requestAnimationFrame(frame) // a held frame is drawn once, and again when its second changes
}
watch(() => props.hold, frame)

// A head with no measured widths: the browser wraps it, this sets it at the largest size that still fits its box.
function fit() {
  const box = head.value
  const el = box?.firstElementChild as HTMLElement | null
  if (!box || !el || shot.value.head?.[0]?.w) return
  let lo = 4
  let hi = box.clientHeight * 1.2
  for (let n = 0; n < 9; n++) {
    const mid = (lo + hi) / 2
    el.style.fontSize = `${mid}px`
    if (el.offsetHeight > box.clientHeight || el.scrollWidth > box.clientWidth) hi = mid
    else lo = mid
  }
  el.style.fontSize = `${lo}px`
}
watch(i, fit, { flush: 'post' })

// Sound. The projector is made here from noise, 24 claw clicks a second; the march is a file, in from the masthead,
// and the reel is cut to its beats (newsreel/reel.ts).
const loading = new AbortController() // the march, if it is still on its way when the film ends
watch(
  () => props.out,
  (out) => out || loading.abort(),
)
function sound(out: GainNode) {
  const ctx = out.context
  const start = ctx.currentTime
  const rate = ctx.sampleRate
  const loop = ctx.createBuffer(1, rate, rate)
  const data = loop.getChannelData(0)
  for (let n = 0; n < rate; n++) data[n] = (Math.random() * 2 - 1) * (0.06 + Math.exp(-(((n * 24) / rate) % 1) * 30))
  const projector = new AudioBufferSourceNode(ctx, { buffer: loop, loop: true })
  const level = new GainNode(ctx, { gain: 0 })
  level.gain.linearRampToValueAtTime(0.4, start + 1.2) // the motor runs up
  projector.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 1400, Q: 0.5 })).connect(level).connect(out)
  projector.start()

  // The 2-pop: one frame of 1 kHz on the 2, as on a real leader.
  const two = shots.find((s) => s.count === 2)!.at
  const pop = new OscillatorNode(ctx, { frequency: 1000 })
  pop.connect(new GainNode(ctx, { gain: 0.1 })).connect(out)
  pop.start(start + two)
  pop.stop(start + two + 1 / 24)

  fetch(MARCH, { signal: loading.signal })
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`march: ${r.status}`))))
    .then((b) => ctx.decodeAudioData(b))
    .then((march) => {
      const t = now()
      const left = shots.at(-1)!.at - t
      if (loading.signal.aborted || left <= 0) return // skipped meanwhile, or the film is all but over
      const lamp = ctx.currentTime + left
      const stop = new GainNode(ctx) // at the bare lamp the film has run out, and the band with it
      stop.gain.setValueAtTime(1, lamp)
      stop.gain.linearRampToValueAtTime(0, lamp + 0.15)
      const src = new AudioBufferSourceNode(ctx, { buffer: march })
      src.connect(stop).connect(out)
      src.start(ctx.currentTime + Math.max(0, music - t), Math.max(0, t - music)) // late to load: join where the film is
    })
    .catch(() => {}) // no march (offline, skipped already, cannot decode): the film runs on the projector alone
}

onMounted(() => {
  t0 = performance.now()
  if (document.hidden) onVisible() // opened in a tab already in the background: wait there
  if (props.out) sound(props.out)
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', onVisible)
  frame()
  fit()
})
onBeforeUnmount(() => {
  loading.abort()
  cancelAnimationFrame(raf)
  removeEventListener('resize', fit)
  document.removeEventListener('visibilitychange', onVisible)
})
</script>

<template>
  <div class="film">
    <div class="reel-frame" aria-hidden="true">
      <div class="weave">
        <picture v-for="(p, n) in plates" :key="p.plate" class="plate" :class="{ on: p === shot }">
          <source type="image/avif" :srcset="`/plates/${p.plate}-768.avif 768w, /plates/${p.plate}-1152.avif 1152w`" :sizes="SIZES" />
          <!-- The first two pictures load ahead of the rest. The pan steps 24 times a second, like the film it pretends to be. -->
          <img
            :src="`/plates/${p.plate}-1152.webp`"
            :srcset="`/plates/${p.plate}-768.webp 768w, /plates/${p.plate}-1152.webp 1152w`"
            :sizes="SIZES"
            alt=""
            decoding="async"
            :fetchpriority="n < 2 ? 'high' : 'low'"
            :style="{ animationDuration: `${p.dur}s`, animationTimingFunction: `steps(${Math.round(p.dur * 24)})` }"
          />
        </picture>

        <div v-if="shot.count" :key="shot.count" class="leader">
          <span class="wipe first"><i /></span>
          <span class="wipe second"><i /></span>
          <i class="cross" />
          <i class="cross up" />
          <i class="ring" />
          <i class="ring inner" />
          <i class="hand" />
          <b>{{ shot.count }}</b>
        </div>
        <div v-else :key="i" class="card" :class="{ lit: shot.lit, story: shot.plate }">
          <p v-if="shot.over" class="over">{{ shot.over }}</p>
          <div v-if="shot.head" ref="head" class="head display">
            <div class="set">
              <span v-for="l in shot.head" :key="l.text" :class="{ fit: l.w }" :style="l.w ? { '--w': l.w } : undefined">
                <template v-if="l.w">{{ l.text }}</template>
                <!-- Words never break at their own hyphen: "E-" alone at a line end reads badly. -->
                <template v-for="(word, n) in l.text.split(' ')" v-else :key="n"><span class="whitespace-nowrap">{{ word }}</span>{{ ' ' }}</template>
              </span>
            </div>
          </div>
          <p v-if="shot.body" class="body">{{ shot.body }}</p>
          <p v-if="shot.foot" class="foot">{{ shot.foot }}</p>
        </div>
      </div>
      <div class="grain" />
      <div class="dust" />
      <i class="scratch" />
      <i class="scratch late" />
      <div class="flicker" />
      <div class="shade" />
    </div>
    <div ref="progress" class="progress" />
  </div>
</template>

<style scoped>
/* Everything inside the frame is sized in container units, so the film is the same picture at any window size.
   Motion is transform and opacity only, mostly in steps: film has no in-between frames. */
.film {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.reel-frame {
  --u: 1cqw; /* the unit small type is set in */
  --band: 40%; /* the words under a picture */
  position: relative;
  overflow: hidden;
  container-type: size;
  width: min(96vw, calc(94dvh * 4 / 3));
  aspect-ratio: 4 / 3;
  border-radius: clamp(8px, 1.6vmin, 20px);
  background: #0b0b0b;
  color: #ecece4;
}
/* A phone held upright gets a taller frame and larger type: 4:3 there would be a strip. */
@media (orientation: portrait) {
  .reel-frame {
    --u: 1.5cqw;
    --band: 47%;
    width: min(100vw, calc(86dvh * 4 / 5));
    aspect-ratio: 4 / 5;
  }
}
.progress {
  position: absolute;
  inset: auto 0 0;
  height: 3px;
  background: rgb(236 236 228 / 0.7);
  transform: scaleX(0);
  transform-origin: left;
}

/* Gate weave: the picture never sits quite still in the projector. */
.weave {
  position: absolute;
  inset: -1%;
  animation: weave 0.5s steps(1) infinite;
}
@keyframes weave {
  17% {
    transform: translate(0.07cqw, -0.1cqw);
  }
  33% {
    transform: translate(-0.05cqw, 0.06cqw);
  }
  50% {
    transform: translate(0.03cqw, 0.11cqw);
  }
  67% {
    transform: translate(-0.08cqw, -0.04cqw);
  }
  83% {
    transform: translate(0.04cqw, 0.02cqw);
  }
}

.plate {
  position: absolute;
  inset: 0 0 var(--band);
  overflow: hidden;
  visibility: hidden;
}
.plate.on {
  visibility: visible;
}
.plate img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: contrast(1.15) brightness(0.9);
}
.plate.on img {
  animation: pan 4s both;
}
.plate:nth-of-type(even) img {
  animation-direction: reverse;
}
@keyframes pan {
  from {
    transform: scale(1.1) translate(-2%, 1.2%);
  }
  to {
    transform: scale(1.2) translate(2%, -1.2%);
  }
}

/* Film leader: a number in two rings on a cross, and a hand that sweeps the frame darker once per number. */
.leader {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #a9a9a1;
  color: #0b0b0b;
}
.leader b {
  position: relative;
  font-size: 44cqh;
  font-stretch: 100%;
  font-weight: 800;
  line-height: 1;
}
.leader i,
.wipe {
  position: absolute;
}
/* The sweep is two half-turns, one per side of the frame, so it needs nothing but rotation. */
.wipe {
  top: 50%;
  left: 50%;
  width: 130cqmax;
  height: 130cqmax;
  margin: -65cqmax;
}
.wipe.first {
  clip-path: inset(0 0 0 50%);
}
.wipe.second {
  clip-path: inset(0 50% 0 0);
}
.wipe i {
  inset: 0;
  background: rgb(0 0 0 / 0.3);
}
.wipe.first i {
  clip-path: inset(0 50% 0 0);
  animation: first 0.8s linear both;
}
.wipe.second i {
  clip-path: inset(0 0 0 50%);
  animation: second 0.8s linear both;
}
@keyframes first {
  50%,
  to {
    transform: rotate(180deg);
  }
}
@keyframes second {
  from,
  50% {
    transform: rotate(0);
  }
  to {
    transform: rotate(180deg);
  }
}
.cross {
  inset: calc(50% - 0.2cqh) 0 auto;
  height: 0.4cqh;
  background: #0b0b0b;
}
.cross.up {
  inset: 0 auto 0 calc(50% - 0.2cqh);
  width: 0.4cqh;
  height: auto;
}
.ring {
  top: 50%;
  left: 50%;
  width: 78cqh;
  height: 78cqh;
  margin: -39cqh;
  border: 0.7cqh solid #f1f1ea;
  border-radius: 50%;
}
.ring.inner {
  width: 66cqh;
  height: 66cqh;
  margin: -33cqh;
}
.hand {
  bottom: 50%;
  left: calc(50% - 0.25cqh);
  width: 0.5cqh;
  height: 65cqmax;
  background: #0b0b0b;
  transform-origin: 50% 100%;
  animation: hand 0.8s linear both;
}
@keyframes hand {
  to {
    transform: rotate(360deg);
  }
}

/* A title card: a small line, the head as big as the card allows, then the body and a foot. */
.card {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto auto;
  row-gap: 2.5cqh;
  padding: 9cqh 9cqw;
  background: #0b0b0b;
  text-align: center;
  text-shadow: 0 0 0.6cqw rgb(255 255 255 / 0.3); /* light bleeds a little on old stock */
  filter: blur(0.04cqw);
}
.card::after {
  content: '';
  position: absolute;
  inset: 3.5cqmin;
  border: max(1px, 0.14cqw) solid currentColor;
  opacity: 0.55;
}
.card:empty::after {
  display: none; /* the bare lamp has no card to frame */
}
.over {
  grid-row: 1;
  font-size: calc(2.7 * var(--u));
  font-stretch: 87%;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.head {
  grid-row: 2;
  display: grid;
  align-content: center;
  min-height: 0;
  container-type: inline-size; /* for .fit lines */
}
.set {
  text-wrap: balance;
}
.set > span {
  display: block;
}
.body {
  grid-row: 3;
  font-size: calc(3.1 * var(--u));
  line-height: 1.25;
  text-wrap: balance;
}
.foot {
  grid-row: 4;
  font-size: calc(2.5 * var(--u));
}
.lit {
  background: #d9d9d0;
  color: #0b0b0b;
  text-shadow: none;
}
/* The ad's title sits over a rule, as the classified ads in the footer do. */
.lit .over {
  justify-self: center;
  padding: 0 3cqw 1.6cqh;
  border-bottom: max(1px, 0.14cqw) solid;
}
/* Under a picture the card is a band along the bottom, set from the left like a caption. */
.story {
  inset: auto 0 0;
  height: var(--band);
  row-gap: 1.6cqh;
  padding: 3.5cqh 6cqw 5cqh;
  text-align: left;
}
.story::after {
  display: none;
}

/* The print: grain that jumps every frame, dust, two scratches, a lamp that flickers and falls off at the corners. */
.grain,
.dust,
.scratch,
.flicker,
.shade {
  position: absolute;
  pointer-events: none;
}
.grain {
  inset: -18%;
  background: var(--grain) 0 0 / 300px;
  animation: grain 0.34s steps(1) infinite;
}
@keyframes grain {
  12% {
    transform: translate(-9%, 5%);
  }
  25% {
    transform: translate(6%, -11%);
  }
  37% {
    transform: translate(-4%, 12%);
  }
  50% {
    transform: translate(11%, 3%);
  }
  62% {
    transform: translate(-12%, -8%);
  }
  75% {
    transform: translate(3%, 9%);
  }
  87% {
    transform: translate(8%, -5%);
  }
}
.dust {
  inset: -10%;
  opacity: 0;
  background:
    radial-gradient(circle at 22% 31%, rgb(0 0 0 / 0.85) 0 0.22cqw, transparent 0.3cqw),
    radial-gradient(ellipse 0.2cqw 0.9cqw at 71% 58%, rgb(0 0 0 / 0.7) 0 99%, transparent),
    radial-gradient(circle at 48% 82%, rgb(255 255 255 / 0.8) 0 0.16cqw, transparent 0.24cqw),
    radial-gradient(circle at 86% 17%, rgb(255 255 255 / 0.7) 0 0.12cqw, transparent 0.2cqw);
  animation: dust 2.9s steps(1) infinite;
}
@keyframes dust {
  6% {
    opacity: 1;
    transform: translate(4%, -6%);
  }
  8% {
    opacity: 0;
  }
  31% {
    opacity: 1;
    transform: translate(-7%, 5%) rotate(90deg);
  }
  33% {
    opacity: 0;
  }
  58% {
    opacity: 1;
    transform: translate(6%, 8%) rotate(200deg);
  }
  61% {
    opacity: 0;
  }
  84% {
    opacity: 1;
    transform: translate(-3%, -4%) rotate(310deg);
  }
  86% {
    opacity: 0;
  }
}
.scratch {
  inset: 0 auto 0 0;
  width: max(1px, 0.1cqw);
  background: rgb(255 255 255 / 0.4);
  opacity: 0;
  animation: scratch 5.3s steps(1) infinite;
}
.scratch.late {
  animation-duration: 7.1s;
  animation-delay: -3s;
  animation-direction: reverse;
}
@keyframes scratch {
  20% {
    opacity: 1;
    transform: translateX(31cqw);
  }
  21.5% {
    transform: translateX(31.3cqw);
  }
  23% {
    transform: translateX(30.8cqw);
  }
  24.5% {
    opacity: 0;
  }
  61% {
    opacity: 0.7;
    transform: translateX(72cqw);
  }
  62.5% {
    transform: translateX(72.4cqw);
  }
  64% {
    opacity: 0;
  }
}
.flicker {
  inset: 0;
  background: #000;
  opacity: 0;
  animation: flicker 0.46s steps(1) infinite;
}
/* Never darker than 4%: on a white frame that is a 9% change in luminance, under the 10% that counts as a flash. */
@keyframes flicker {
  9% {
    opacity: 0.025;
  }
  18% {
    opacity: 0.005;
  }
  27% {
    opacity: 0.035;
  }
  36% {
    opacity: 0;
  }
  45% {
    opacity: 0.02;
  }
  55% {
    opacity: 0.03;
  }
  64% {
    opacity: 0.005;
  }
  73% {
    opacity: 0.015;
  }
  82% {
    opacity: 0.04;
  }
  91% {
    opacity: 0.01;
  }
}
.shade {
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 52%, rgb(0 0 0 / 0.5) 100%);
  box-shadow: inset 0 0 6cqw rgb(0 0 0 / 0.6);
}
</style>
