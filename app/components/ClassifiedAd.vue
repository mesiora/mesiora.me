<script setup lang="ts">
import { profile } from '~/data/site'

// The contact block, set like a newspaper classified ad. Each subject opens the visitor's mail app with that subject.
const subjects = ['Remote role', 'Role in Thailand', 'Freelance project']
const status = ref<'idle' | 'copied' | 'failed'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  try {
    await navigator.clipboard.writeText(profile.email)
    status.value = 'copied'
  } catch {
    status.value = 'failed' // no clipboard access (insecure page, old browser): the address stays visible to copy by hand
  }
  clearTimeout(timer)
  timer = setTimeout(() => (status.value = 'idle'), 2400)
}
</script>

<template>
  <section aria-labelledby="ad-title" class="ad relative max-w-md border p-4">
    <h2 id="ad-title" class="display border-b pb-1 text-[1.6rem]">Situations wanted</h2>
    <!-- Justified only when wide: on a phone the unbreakable email address leaves rivers of space. -->
    <p class="mt-2 hyphens-auto sm:text-justify">
      <strong>Architect and lead web developer,</strong> ten years, Symfony and Nuxt. Led six services for a central
      bank; maintains a university platform for 10,000+ students and staff. Bangkok, UTC+7, remote welcome. Write to
      <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>, subject:
    </p>
    <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1">
      <li v-for="s in subjects" :key="s">
        <a :href="`mailto:${profile.email}?subject=${encodeURIComponent(s)}`">{{ s }}</a>
      </li>
    </ul>
    <button type="button" class="btn mt-4" @click="copy">Copy email</button>
    <span v-if="status === 'copied'" class="stamp display" aria-hidden="true">Copied</span>
    <p role="status" class="sr-only">
      {{ status === 'copied' ? 'Email address copied' : status === 'failed' ? 'Copy failed: select the address above' : '' }}
    </p>
    <p v-if="status === 'failed'" class="mt-2 text-muted">Copy did not work here: select the address above.</p>
  </section>
</template>

<style scoped>
.ad {
  font-size: 0.95rem;
  line-height: 1.4;
}
/* A rubber stamp: lands with a short thump, then stays until the status clears. */
.stamp {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  padding: 0.1em 0.45em;
  border: 3px solid currentColor;
  background: var(--color-lilac);
  font-size: 2rem;
  transform: rotate(-8deg);
  animation: thump 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.3);
}
@keyframes thump {
  from {
    opacity: 0;
    transform: rotate(-8deg) scale(1.6);
  }
}
</style>
