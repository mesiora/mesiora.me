<script setup lang="ts">
import { siteUrl } from '~/data/site'

// Press-proof mode, the site's easter egg. G (or Proof in the footer) lays a printer's marks over the page: the
// 12-column grid, crop marks, registration targets, a slug line, and a dashed edge on every block. Esc or G again ends it.
const on = useState('proof', () => false)

function onKey(e: KeyboardEvent) {
  // Held keys and IME composition would strobe the overlay; typing in a field must never trigger it.
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.isComposing) return
  if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return
  if (e.key === 'g' || e.key === 'G') on.value = !on.value
  else if (e.key === 'Escape') on.value = false
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.documentElement.classList.remove('proof')
})
watch(on, (v) => document.documentElement.classList.toggle('proof', v))

const today = () => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date())
</script>

<template>
  <div v-if="on" class="sheet" aria-hidden="true">
    <div class="cols px-5 sm:px-8">
      <span v-for="i in 12" :key="i" />
    </div>
    <span v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" :class="['crop', c]" />
    <svg v-for="r in ['top', 'bottom']" :key="r" :class="['reg', r]" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="11" />
      <path d="M20 0v40M0 20h40" />
    </svg>
    <!-- Phones have no G or Esc and little width: the short line points back at the Proof button. -->
    <p class="slug display">
      Proof<span class="hidden md:inline"> / {{ bare(siteUrl) }} / {{ today() }} / G or Esc to close</span>
      <span class="md:hidden"> / tap Proof to close</span>
    </p>
  </div>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  z-index: 50;
  pointer-events: none;
}
.cols {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  column-gap: 1.5rem;
}
.cols span {
  border-inline: 1px solid var(--color-lilac);
  background: rgb(200 192 255 / 0.22);
}
/* Twelve columns crush to slivers on a phone: show four, as a narrow page would be set. */
@media (max-width: 639px) {
  .cols {
    grid-template-columns: repeat(4, 1fr);
  }
  .cols span:nth-child(n + 5) {
    display: none;
  }
}
.crop {
  position: absolute;
  width: 1.5rem;
  height: 1.5rem;
  border: 0 solid var(--color-ink);
}
.tl {
  top: 0.5rem;
  left: 0.5rem;
  border-top-width: 1px;
  border-left-width: 1px;
}
.tr {
  top: 0.5rem;
  right: 0.5rem;
  border-top-width: 1px;
  border-right-width: 1px;
}
.bl {
  bottom: 0.5rem;
  left: 0.5rem;
  border-bottom-width: 1px;
  border-left-width: 1px;
}
.br {
  right: 0.5rem;
  bottom: 0.5rem;
  border-right-width: 1px;
  border-bottom-width: 1px;
}
.reg {
  position: absolute;
  left: calc(50% - 1rem);
  width: 2rem;
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 1.5;
}
.top {
  top: 0.35rem;
}
.bottom {
  bottom: 0.35rem;
}
/* Below 1024px the slug line reaches the middle of the page, where the bottom target would sit under it. */
@media (max-width: 1023px) {
  .bottom {
    display: none;
  }
}
.slug {
  position: absolute;
  bottom: 0.6rem;
  left: 2.5rem;
  padding: 0 0.4rem;
  background: var(--color-paper);
  font-size: 0.95rem;
}
</style>

<style>
html.proof header,
html.proof main section,
html.proof footer,
html.proof details {
  outline: 1px dashed rgb(0 0 0 / 0.4);
  outline-offset: -1px;
}
</style>
