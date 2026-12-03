<script setup lang="ts">
import { profile } from '~/data/site'

// The contact block, set like a newspaper's classified page: one ad per kind of reader. Each ad's link opens the
// visitor's mail app with that ad's subject.
const ads = [
  {
    title: 'Situations wanted',
    text: 'Architect or lead developer for a remote team. Ten years of Symfony and Nuxt; led six services for a central bank. Bangkok, UTC+7: overlaps the European working day and US mornings.',
    subject: 'Remote role',
  },
  {
    title: 'Role in Thailand',
    text: 'Senior or lead role with a Thai company. Maintains a university platform for 10,000+ students and staff and reviews other developers’ code on it. Thai and English.',
    subject: 'Role in Thailand',
  },
  {
    title: 'Freelance',
    text: 'Your web platform built from the first schema to the production cutover: Symfony API, Nuxt front end. Six years on one university platform: stays after launch.',
    subject: 'Freelance project',
  },
]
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
  <section aria-label="Classified ads" class="ads">
    <ul class="grid gap-4 md:grid-cols-3">
      <li v-for="ad in ads" :key="ad.subject" class="flex flex-col border p-4">
        <h2 class="display border-b pb-1 text-[1.6rem]">{{ ad.title }}</h2>
        <!-- Justified only when the column is wide enough not to leave rivers of space. -->
        <p class="mt-2 mb-4 hyphens-auto xl:text-justify">{{ ad.text }}</p>
        <a class="mt-auto self-start" :href="`mailto:${profile.email}?subject=${encodeURIComponent(ad.subject)}`">
          Write: {{ ad.subject }}
        </a>
      </li>
    </ul>
    <div class="relative mt-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
      <p v-if="status === 'failed'" class="text-muted">Copy did not work here: select the address below.</p>
      <button type="button" class="btn" @click="copy">Copy email</button>
      <span v-if="status === 'copied'" class="stamp display" aria-hidden="true">Copied</span>
    </div>
    <p role="status" class="sr-only">
      {{ status === 'copied' ? 'Email address copied' : status === 'failed' ? 'Copy failed: select the address below' : '' }}
    </p>
  </section>
</template>

<style scoped>
.ads {
  font-size: 0.95rem;
  line-height: 1.4;
}
/* A rubber stamp: lands with a short thump on the corner of the last ad, then stays until the status clears. */
.stamp {
  position: absolute;
  right: 1rem;
  bottom: calc(100% - 0.5rem);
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
