<script setup lang="ts">
import { cvCopy, cvPdf, heroLines, portfolioPdf, profile, projects, sectors, sideProjects, siteUrl, skillGroups, stats, timeline } from '~/data/site'

// Who this page is about, for search engines: the same facts as the page, in their vocabulary.
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        mainEntity: {
          '@type': 'Person',
          name: heroLines[0]!.text,
          alternateName: profile.name,
          jobTitle: cvCopy.job.title,
          url: siteUrl,
          sameAs: [profile.linkedin, profile.github, profile.teamPage],
          knowsLanguage: profile.languages.split(', '),
        },
      }),
    },
  ],
})

// Each hero line renders with a trailing space so the words stay apart in extracted text (crawlers, PDF checks).
</script>

<template>
  <Dateline />
  <section class="@container px-5 pt-6 pb-8 sm:px-8 sm:pt-10">
    <h1 class="display">
      <span v-for="l in heroLines" :key="l.text" class="fit" :style="{ '--w': l.w }">{{ l.text + ' ' }}</span>
    </h1>
  </section>

  <section class="grid gap-8 border-t px-5 py-8 sm:px-8 lg:grid-cols-12">
    <p class="text-muted lg:col-span-4">
      {{ profile.title }}.<br />
      {{ profile.location }}.
    </p>
    <div class="lg:col-span-8">
      <p class="pitch max-w-[34ch] text-[clamp(1.4rem,2.6vw,2.2rem)] leading-[1.18]">{{ profile.pitch }}</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a class="btn btn--solid" :href="`mailto:${profile.email}`">Email me</a>
        <a class="btn" :href="profile.linkedin">LinkedIn</a>
        <a class="btn" :href="profile.github">GitHub</a>
        <a v-if="cvPdf" class="btn" :href="cvPdf" target="_blank" rel="noopener">Download CV<span class="sr-only"> (opens in a new tab)</span></a>
        <a v-if="portfolioPdf" class="btn" :href="portfolioPdf" target="_blank" rel="noopener">Portfolio PDF<span class="sr-only"> (opens in a new tab)</span></a>
      </div>
    </div>
  </section>

  <div class="band overflow-hidden border-y bg-lilac py-3">
    <ul aria-label="Kinds of systems I have worked on" class="band-track display flex w-max text-[clamp(1.75rem,4vw,3.25rem)]">
      <template v-for="copy in 2" :key="copy">
        <li v-for="s in sectors" :key="`${copy}${s}`" class="flex items-center" :aria-hidden="copy === 2 || undefined">
          <span class="px-6">{{ s }}</span><span class="dot" />
        </li>
      </template>
    </ul>
  </div>

  <section id="work" class="px-5 pt-16 sm:px-8">
    <div class="flex flex-wrap items-end justify-between gap-4 pb-6">
      <h2 class="display text-[clamp(3rem,9vw,8rem)]">Selected work</h2>
      <p class="text-muted">{{ projects.length }} projects, 2020 to now</p>
    </div>
    <details v-for="p in projects" :id="p.id" :key="p.id" class="project border-t last:border-b">
      <summary class="grid cursor-pointer grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5 sm:grid-cols-12 sm:items-baseline">
        <span class="text-muted sm:col-span-2">{{ p.years + ' ' }}</span>
        <span class="display col-span-2 text-[clamp(1.9rem,3.6vw,3.25rem)] sm:col-span-6">{{ p.name + ' ' }}</span>
        <span class="col-span-2 sm:col-span-3">{{ p.role }}</span>
        <!-- On phones the + sits beside the years, so every row still reads as something that opens. -->
        <span class="plus col-start-2 row-start-1 justify-self-end text-3xl leading-none sm:col-span-1 sm:col-start-auto sm:row-start-auto" aria-hidden="true">+</span>
      </summary>
      <div class="grid gap-6 pb-10 sm:grid-cols-12">
        <div class="sm:col-span-6 sm:col-start-3">
          <p class="text-[1.3rem] leading-snug">{{ p.line }}</p>
          <ul class="mt-4 list-disc space-y-1 pl-5">
            <li v-for="b in p.built" :key="b">{{ b }}</li>
          </ul>
          <NuxtLink v-if="p.study" :to="`/work/${p.id}`" class="btn btn--solid mt-6">Read the case study</NuxtLink>
        </div>
        <dl class="space-y-3 sm:col-span-3">
          <div>
            <dt class="text-muted">Stack</dt>
            <dd>{{ p.stack.join(', ') }}</dd>
          </div>
          <div v-if="p.numbers.length">
            <dt class="text-muted">In numbers</dt>
            <dd v-for="n in p.numbers" :key="n">{{ n }}</dd>
          </div>
          <div v-if="p.link">
            <dt class="sr-only">Link</dt>
            <dd><a :href="p.link">{{ p.link.includes('github.com') ? 'Public repo on GitHub' : `Project page on ${host(p.link)}` }}</a></dd>
          </div>
        </dl>
      </div>
    </details>
  </section>

  <section id="side-projects" class="px-5 pt-24 sm:px-8">
    <h2 class="display pb-6 text-[clamp(3rem,9vw,8rem)]">Side projects</h2>
    <ul class="grid border-t sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10">
      <li v-for="s in sideProjects" :key="s.name" class="side relative border-b py-6 lg:border-b-0">
        <!-- Every card opens with its plate, so the four pictures line up as one row. -->
        <PlatePicture v-if="s.plate" :id="s.plate.id" :alt="s.plate.alt" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" lazy class="mb-5" />
        <p class="text-muted">{{ s.years }}</p>
        <h3 class="display mt-2 text-[2rem]">{{ s.name }}</h3>
        <p class="mt-3">{{ s.line }}</p>
        <p class="mt-3 text-muted">{{ s.stack.join(', ') }}</p>
        <a v-if="s.link" class="mt-3 inline-block" :href="s.link">{{ s.link.includes('gumroad.com') ? 'Get it on Gumroad' : `Try it at ${bare(s.link)}` }}</a>
      </li>
    </ul>
    <p class="mt-3 text-muted">Illustrations AI-generated in the style of 1960s press photos.</p>
  </section>

  <section id="timeline" class="grid gap-10 px-5 pt-24 sm:px-8 lg:grid-cols-12">
    <div class="lg:col-span-5">
      <h2 class="display text-[clamp(3rem,9vw,8rem)]">Timeline</h2>
      <dl class="mt-8 grid grid-cols-2 gap-px border bg-ink">
        <div v-for="s in stats" :key="s.label" class="bg-paper p-4">
          <dt class="text-muted">{{ s.label }}</dt>
          <dd class="display text-[2.5rem]">{{ s.value }}</dd>
        </div>
      </dl>
      <div class="mt-10 space-y-5">
        <div v-for="g in skillGroups" :key="g.label">
          <h3 class="text-muted">{{ g.label }}</h3>
          <p>{{ g.items.join('; ') }}</p>
        </div>
        <p class="text-muted">{{ profile.education }}. Speaks {{ profile.languages.replace(', ', ' and ') }}.</p>
      </div>
    </div>
    <ol class="border-t lg:col-span-7">
      <li v-for="t in timeline" :key="t.year" class="grid grid-cols-[5.5rem_1fr] items-baseline gap-4 border-b py-3">
        <span class="display text-[2rem]">{{ t.year + ' ' }}</span>
        <span>{{ t.text }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.band-track {
  animation: slide 45s linear infinite;
}
.band:hover .band-track {
  animation-play-state: paused;
}
/* Reduced motion stops the slide (main.css), so wrap the list and drop the copy instead of cutting it off. */
@media (prefers-reduced-motion: reduce) {
  .band-track {
    flex-wrap: wrap;
    width: auto;
  }
  .band-track > [aria-hidden] {
    display: none;
  }
}
@keyframes slide {
  to {
    transform: translateX(-50%);
  }
}
.dot {
  width: 0.28em;
  height: 0.28em;
  background: var(--color-ink);
}
.project summary {
  list-style: none;
}
.project summary::-webkit-details-marker {
  display: none;
}
.project summary:hover .display {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.12em;
}
.plus {
  transition: transform 0.2s;
}
.project[open] .plus {
  transform: rotate(45deg);
}
@media (min-width: 1024px) {
  /* The rule sits in the middle of the gap, so all four columns, and their pictures, get the same width. */
  .side + .side::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 -1.25rem;
    border-left: 1px solid var(--color-ink);
  }
}
</style>
