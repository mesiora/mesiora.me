<script setup lang="ts">
import { cvPdf, newsreel, portfolioPdf, profile } from '~/data/site'

const proof = useState('proof', () => false)
const film = useState('newsreel', () => 0) // each click plays the newsreel (components/Newsreel.client.vue)
</script>

<template>
  <a href="#main" class="btn btn--solid sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4">Skip to content</a>

  <header class="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-3 sm:px-8">
    <NuxtLink to="/" class="font-semibold no-underline">{{ profile.name }}</NuxtLink>
    <!-- On a phone the button sits beside the name, where it fits from 375px up: the first screen needs a way to
         reach Khom. Wider screens have it at the end of the nav. -->
    <a class="btn btn--solid hidden px-3 min-[375px]:max-sm:inline-flex" :href="`mailto:${profile.email}`">Email me</a>
    <!-- The router calls a link to /#work "current" on the home page; only the name link really is. -->
    <nav aria-label="Sections" class="flex flex-wrap items-center gap-x-6 gap-y-2 [&>a]:no-underline">
      <NuxtLink to="/#work" aria-current-value="false">Work</NuxtLink>
      <NuxtLink to="/#side-projects" aria-current-value="false">Side projects</NuxtLink>
      <NuxtLink to="/#timeline" aria-current-value="false">Timeline</NuxtLink>
      <a v-if="cvPdf" :href="cvPdf" target="_blank" rel="noopener">CV<span class="sr-only"> (opens in a new tab)</span></a>
      <a class="btn btn--solid hidden sm:inline-flex" :href="`mailto:${profile.email}`">Email me</a>
    </nav>
  </header>

  <main id="main">
    <slot />
  </main>

  <footer class="@container mt-24 border-t px-5 pt-8 pb-6 sm:px-8">
    <p class="text-muted">New role, project or question about one of these systems?</p>
    <a class="display fit mt-2 no-underline hover:text-muted" style="--w: 3.47" :href="`mailto:${profile.email}`">Email me</a>
    <ClassifiedAd class="mt-8" />
    <div class="mt-6 flex flex-wrap justify-between gap-4 border-t pt-4">
      <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
      <div class="flex flex-wrap gap-x-6 gap-y-2">
        <a :href="profile.linkedin">LinkedIn</a>
        <a :href="profile.github">GitHub</a>
        <a :href="profile.teamPage">Outsourcify team page</a>
        <a v-if="cvPdf" :href="cvPdf" target="_blank" rel="noopener">CV (PDF)<span class="sr-only"> (opens in a new tab)</span></a>
        <a v-if="portfolioPdf" :href="portfolioPdf" target="_blank" rel="noopener">Portfolio (PDF)<span class="sr-only"> (opens in a new tab)</span></a>
        <button type="button" class="underline underline-offset-[0.2em]" :aria-pressed="proof" title="Press proof (G)" @click="proof = !proof">Proof</button>
        <ClientOnly><button type="button" data-newsreel class="underline underline-offset-[0.2em]" @click="film++">{{ newsreel.footer }}</button></ClientOnly>
      </div>
    </div>
  </footer>
  <PressProof />
  <Newsreel />
</template>
