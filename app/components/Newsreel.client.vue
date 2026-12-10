<script setup lang="ts">
import { newsreel as copy, profile } from '~/data/site'

// Newsreel mode: a small card offers it. The film (NewsreelShow), its pictures and its march load only on that click.
// When the film ends the page keeps a newsreel look until "Back to normal".
const route = useRoute()
const state = ref<'idle' | 'show' | 'look'>('idle')
const offer = ref(false)
const muted = ref(false)
const out = shallowRef<GainNode | null>(null) // everything the film plays goes through this one volume
const ask = useState('newsreel', () => 0) // the footer button
const proof = useState('proof', () => false) // press-proof mode (PressProof.vue), which has an Esc of its own
// ?newsreel=12.5 holds the film at 12.5 s, silent: one frame to look at. Any other value only opens the card.
const hold = computed(() => {
  const q = route.query.newsreel
  const n = typeof q === 'string' && q.trim() ? Number(q) : NaN
  return Number.isFinite(n) && n >= 0 ? n : -1
})
const root = ref<HTMLElement>()
const skip = ref<HTMLElement>()
const bar = ref<HTMLElement>()
let offerTimer: ReturnType<typeof setTimeout> | undefined
let settled = false // the card has been answered, or the film played: do not offer it again

// Film grain as a small tile, made here once: nothing to download.
function grain() {
  const c = document.createElement('canvas')
  c.width = c.height = 192
  const g = c.getContext('2d')!
  const px = g.createImageData(192, 192)
  for (let n = 0; n < px.data.length; n += 4) {
    px.data[n] = px.data[n + 1] = px.data[n + 2] = Math.random() * 255
    px.data[n + 3] = 46
  }
  g.putImageData(px, 0, 0)
  return `url(${c.toDataURL()})`
}

// The volume. Made inside the click: a browser only lets sound start from one.
function volume() {
  let ctx: AudioContext | undefined
  try {
    ctx = new AudioContext()
    ctx.resume().catch(() => {}) // iOS starts it suspended even here
    const gain = new GainNode(ctx, { gain: muted.value ? 0 : 1 })
    gain.connect(ctx.destination)
    return gain
  } catch {
    ctx?.close().catch(() => {})
    return null // no sound device, or no Web Audio: the film runs silent
  }
}

// Answered once, by playing or by "No thanks": the card stays away for the rest of the visit, reloads included.
function settle() {
  disarm()
  settled = true
  offer.value = false
  try {
    sessionStorage.setItem('newsreel-off', '1')
  } catch {} // storage blocked: the card stays away until the next full load
}

function play() {
  if (state.value === 'show') return
  settle()
  const html = document.documentElement
  if (!html.style.getPropertyValue('--grain')) html.style.setProperty('--grain', grain())
  if (hold.value < 0) out.value = volume()
  state.value = 'show'
}

function end(next: 'look' | 'idle') {
  const gain = out.value
  out.value = null
  if (gain) {
    const ctx = gain.context as AudioContext
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1) // fade: a cut would click
    setTimeout(() => ctx.close().catch(() => {}), 700)
  }
  state.value = next
}

// The card, the stage and the bar sit last in the page, after the footer. When one goes away with the keyboard focus
// in it, the focus moves to its neighbour, the footer's Newsreel button, so it is not dropped at the top of the page.
// Focus that was elsewhere stays where it was, and so does the unseen focus a mouse click leaves on a button: handed
// on, the visitor's next Space would start the film they had just declined.
function leave(change: () => void) {
  const from = document.activeElement
  const held = !!from && !!root.value?.contains(from) && from.matches(':focus-visible')
  change()
  if (held) nextTick(() => document.querySelector<HTMLElement>('[data-newsreel]')?.focus({ preventScroll: true }))
}
const dismiss = () => leave(settle)
const back = () => leave(() => (state.value = 'idle'))

// What each state does to the page around this component.
function apply(s: typeof state.value) {
  const html = document.documentElement
  html.classList.toggle('newsreel', s === 'look')
  html.style.overflow = s === 'show' ? 'hidden' : ''
  // While the film runs the page under it is out of reach: Tab and screen readers stay with Mute and Skip.
  for (const c of Array.from(root.value?.parentElement?.children ?? [])) if (c !== root.value) (c as HTMLElement).inert = s === 'show'
}
// While the card is up the page ends with room for it (main.css), so it never sits on the footer's last links.
watchEffect(() => document.documentElement.classList.toggle('newsreel-card', offer.value && state.value === 'idle'))
watch(state, (s) => {
  apply(s)
  nextTick(() => (s === 'show' ? skip.value : s === 'look' ? bar.value?.querySelector('a') : null)?.focus({ preventScroll: true }))
})
watch(muted, (m) => out.value?.gain.setTargetAtTime(m ? 0 : 1, out.value.context.currentTime, 0.03))
watch(ask, play, { flush: 'sync' }) // still inside the footer button's click, for the sound
// The film failed to load or broke: give the page back.
onErrorCaptured((e) => {
  if (state.value !== 'show') return
  console.error(e)
  leave(() => end('idle'))
  return false
})

function onKey(e: KeyboardEvent) {
  // Esc answers the card, unless press-proof mode is on: that Esc closes the proof, and the next one the card.
  if (e.key === 'Escape' && offer.value && state.value === 'idle' && !proof.value) dismiss()
  if (state.value !== 'show') return
  if (e.key === 'Escape') end('look')
  // The page's own G (press proof) and Esc must not fire under the film.
  if (e.key === 'Escape' || e.key === 'g' || e.key === 'G') e.stopImmediatePropagation()
}

// The card offers the film on the home page only: a case study is being read, and it would interrupt. A wide screen
// gets it after six seconds or a scroll; a phone only after a scroll, so it never covers the first screen's pitch and
// buttons.
function disarm() {
  removeEventListener('scroll', onScroll)
  clearTimeout(offerTimer)
}
function showOffer() {
  disarm()
  offer.value = true
}
const onScroll = () => scrollY > 400 && showOffer()
function arm() {
  disarm()
  if (settled || route.path !== '/') return
  try {
    if (sessionStorage.getItem('newsreel-off')) return
  } catch {}
  addEventListener('scroll', onScroll, { passive: true })
  if (matchMedia('(min-width: 640px)').matches) offerTimer = setTimeout(showOffer, 6000)
}
watch(
  () => route.path,
  () => {
    if (state.value === 'show') end('idle')
    offer.value = false
    arm()
  },
)

onMounted(() => {
  addEventListener('keydown', onKey, true)
  // A link to ?newsreel opens the card at once. It still takes a click: sound cannot start without one.
  if (route.query.newsreel !== undefined) showOffer()
  else arm()
})
onBeforeUnmount(() => {
  disarm()
  removeEventListener('keydown', onKey, true)
  end('idle')
  apply('idle')
  document.documentElement.classList.remove('newsreel-card')
})
</script>

<template>
  <div ref="root" class="print:hidden">
    <Transition name="rise">
      <div v-if="offer && state === 'idle'" class="fixed right-4 bottom-4 z-40 w-[19rem] max-w-[calc(100vw-2rem)] border bg-paper p-4">
        <p class="display text-[1.7rem]">{{ copy.offer.title }}</p>
        <p class="mt-1">{{ copy.offer.text }}</p>
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" class="btn btn--solid whitespace-nowrap" @click="play">{{ copy.offer.play }}</button>
          <button type="button" class="whitespace-nowrap underline underline-offset-[0.2em]" @click="dismiss">{{ copy.offer.no }}</button>
        </div>
      </div>
    </Transition>

    <Transition name="lights">
      <div v-if="state === 'show'" class="stage fixed inset-0 z-[70] bg-black" role="dialog" aria-modal="true" :aria-label="copy.stage" aria-describedby="newsreel-about">
        <p id="newsreel-about" class="sr-only">{{ copy.described }}</p>
        <LazyNewsreelShow :out="out" :hold="hold" @done="end('look')" />
        <div class="ctls absolute top-3 right-3 flex gap-2">
          <button v-if="out" type="button" class="ctl" @click="muted = !muted">{{ muted ? copy.soundOn : copy.soundOff }}</button>
          <button ref="skip" type="button" class="ctl" @click="end('look')">{{ copy.skip }}</button>
        </div>
      </div>
    </Transition>

    <template v-if="state === 'look'">
      <div class="look" aria-hidden="true" />
      <div ref="bar" class="fixed right-4 bottom-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-wrap justify-end gap-2">
        <!-- Tighter on a phone, so the three stay on one row. -->
        <a class="btn btn--solid max-sm:px-3" :href="`mailto:${profile.email}`">Email me</a>
        <button type="button" class="btn bg-paper max-sm:px-3" @click="play">{{ copy.replay }}</button>
        <button type="button" class="btn bg-paper max-sm:px-3" @click="back">{{ copy.back }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* The card slides up from the corner: transform and opacity only. */
.rise-enter-active,
.rise-leave-active {
  transition:
    transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.35s;
}
.rise-enter-from,
.rise-leave-to {
  transform: translateY(1rem);
  opacity: 0;
}
/* House lights down, and up again more slowly when the film has run out. */
.lights-enter-active {
  transition: opacity 0.3s;
}
.lights-leave-active {
  transition: opacity 0.7s;
}
.lights-enter-from,
.lights-leave-to {
  opacity: 0;
}
.ctl {
  min-height: 44px;
  padding: 0 1rem;
  border: 1px solid rgb(255 255 255 / 0.55);
  border-radius: 999px;
  background: rgb(0 0 0 / 0.6);
  color: #ecece4;
  font-stretch: 87%;
  font-weight: 600;
}
/* A phone on its side has no room beside the frame for two buttons in a row. */
@media (orientation: landscape) and (max-height: 500px) {
  .ctls {
    flex-direction: column;
    align-items: flex-end;
  }
}
.ctl:hover {
  background: #ecece4;
  color: #000;
}
.stage :focus-visible {
  outline-color: #ecece4;
}
/* The look that stays: a film gate around the window, dark corners and still grain. Nothing here moves, so the page
   stays easy to read; main.css turns the lilac grey and darkens the grey text to keep its contrast in the corners. */
.look {
  position: fixed;
  inset: 8px;
  z-index: 55;
  pointer-events: none;
  border-radius: 20px;
  box-shadow: 0 0 0 60px #000;
  background: radial-gradient(ellipse farthest-corner at center, transparent 66%, rgb(0 0 0 / 0.26) 100%);
}
.look::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--grain) 0 0 / 240px;
  opacity: 0.4;
}
</style>
