<script setup lang="ts">
import { heroLines, profile, projects, sectors, sideProjects, siteUrl, skillGroups, stats } from '~/data/site'

// Portfolio PDF, one A4 landscape sheet per page; scripts/print-pdf.ts prints it to public/khom-portfolio.pdf.
// Sheets use min-height, so a sheet that overflows grows onto a second page and the PDF test's page count fails.
definePageMeta({ layout: false })
useHead({ title: 'Itsarachon Puansak (Khom), portfolio' })
useSeoMeta({ robots: 'noindex' }) // the print layout is the PDF's source, not a page for search results
const studies = projects.filter((p) => p.study)
const more = projects.filter((p) => !p.study)
const linkLabel = (url: string) => (url.includes('github.com') ? 'Public repo' : 'Project page')
</script>

<template>
  <main class="deck">
    <section class="sheet @container flex flex-col justify-between">
      <h1 class="display">
        <span v-for="l in heroLines" :key="l.text" class="fit" :style="{ '--w': l.w }">{{ l.text + ' ' }}</span>
      </h1>
      <div>
        <p class="band display">
          <span class="run"><span v-for="s in sectors" :key="s" class="item">{{ s }}</span></span>
        </p>
        <div class="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t pt-3">
          <span>{{ profile.name }}, {{ profile.title }}</span>
          <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        </div>
      </div>
    </section>

    <section class="sheet grid grid-cols-12 gap-x-8">
      <div class="col-span-7 flex flex-col justify-between">
        <p class="pitch">{{ profile.pitch }}</p>
        <div class="space-y-1 text-muted">
          <p>{{ profile.title }}.</p>
          <p>{{ profile.location }}.</p>
          <p>{{ profile.education }}. Speaks {{ profile.languages.replace(', ', ' and ') }}.</p>
        </div>
      </div>
      <div class="col-span-5 flex flex-col justify-between">
        <dl class="grid grid-cols-2 gap-px border bg-ink">
          <div v-for="s in stats" :key="s.label" class="bg-paper p-3">
            <dt class="text-muted">{{ s.label }}</dt>
            <dd class="display stat">{{ s.value }}</dd>
          </div>
        </dl>
        <div class="space-y-3">
          <div v-for="g in skillGroups" :key="g.label">
            <h2 class="text-muted">{{ g.label }}</h2>
            <p>{{ g.items.join('; ') }}</p>
          </div>
        </div>
      </div>
    </section>

    <section v-for="p in studies" :key="p.id" class="sheet flex flex-col">
      <header class="grid grid-cols-12 gap-x-8 border-b pb-4">
        <h2 class="display case-name col-span-7">{{ p.name }}</h2>
        <dl class="col-span-5 grid grid-cols-2 gap-x-6 gap-y-2 self-end">
          <div>
            <dt class="text-muted">Role</dt>
            <dd>{{ p.role }}</dd>
          </div>
          <div>
            <dt class="text-muted">Years</dt>
            <dd>{{ p.years }}</dd>
          </div>
          <div v-if="p.numbers.length" class="col-span-2">
            <dt class="text-muted">In numbers</dt>
            <dd>{{ p.numbers.join('; ') }}</dd>
          </div>
        </dl>
      </header>
      <div class="grid flex-1 grid-cols-12 gap-x-8 pt-4">
        <div class="col-span-4">
          <h3 class="display label">The job</h3>
          <p class="job">{{ p.study!.job }}</p>
          <h3 class="display label mt-4">{{ p.team ? 'What we built' : 'What I built' }}</h3>
          <ul class="list-disc space-y-1 pl-4">
            <li v-for="b in p.built" :key="b">{{ b }}</li>
          </ul>
          <p class="mt-3 text-muted">Stack: {{ p.stack.join(', ') }}</p>
          <p v-if="p.link" class="mt-1 text-muted">{{ linkLabel(p.link) }}: <a class="proof" :href="p.link">{{ bare(p.link) }}</a></p>
        </div>
        <div class="col-span-4 space-y-3 border-l pl-6">
          <h3 class="display label">How it works</h3>
          <div v-for="n in p.study!.notes" :key="n.title">
            <h4 class="font-bold">{{ n.title }}</h4>
            <p>{{ n.text }}</p>
          </div>
        </div>
        <div class="col-span-4 border-l pl-6">
          <h3 class="display label">The system</h3>
          <p v-if="p.study!.systemNote" class="text-muted">{{ p.study!.systemNote }}</p>
          <ol class="mt-2">
            <li v-for="(row, i) in p.study!.system" :key="row.label" class="layer">
              <span class="text-muted">{{ row.label }}</span>
              <ul class="mt-1 flex flex-wrap gap-1.5">
                <li v-for="part in row.parts" :key="part" :class="['part', i === 0 && 'part--people']">{{ part }}</li>
              </ul>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <section class="sheet grid grid-cols-2 gap-x-10">
      <div>
        <h2 class="display section">More work</h2>
        <div v-for="p in more" :key="p.id" class="entry">
          <h3 class="font-bold">{{ p.name }}</h3>
          <p class="text-muted">{{ p.role }}, {{ p.years }}</p>
          <p>{{ p.line }}</p>
          <p class="text-muted">{{ p.stack.join(', ') }}</p>
          <p v-if="p.link" class="text-muted">{{ linkLabel(p.link) }}: <a class="proof" :href="p.link">{{ bare(p.link) }}</a></p>
        </div>
      </div>
      <div class="border-l pl-10">
        <h2 class="display section">Side projects</h2>
        <div v-for="s in sideProjects" :key="s.name" class="entry">
          <h3 class="font-bold">{{ s.name }}</h3>
          <p class="text-muted">{{ s.years }}</p>
          <p>{{ s.line }}</p>
          <p class="text-muted">{{ s.stack.join(', ') }}</p>
          <p v-if="s.link" class="text-muted">{{ s.link.includes('gumroad.com') ? 'On Gumroad:' : 'Live at' }} <a class="proof" :href="s.link">{{ bare(s.link) }}</a></p>
        </div>
      </div>
    </section>

    <section class="sheet @container flex flex-col justify-end">
      <p class="text-muted">New role, project or question about one of these systems?</p>
      <a class="display fit" style="--w: 3.47" :href="`mailto:${profile.email}`">Email me</a>
      <div class="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t pt-3">
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
        <a class="whitespace-nowrap" :href="siteUrl">{{ bare(siteUrl) }}</a>
        <a class="whitespace-nowrap" :href="profile.linkedin">{{ bare(profile.linkedin) }}</a>
        <a :href="profile.github">{{ bare(profile.github) }}</a>
        <a :href="profile.teamPage">{{ bare(profile.teamPage) }}</a>
        <span>{{ profile.location }}</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
.deck {
  font-size: 11pt;
  line-height: 1.38;
}
.sheet {
  box-sizing: border-box;
  width: 297mm;
  min-height: 210mm;
  padding: 13mm 14mm;
  background: var(--color-paper);
  break-after: page;
}
.sheet:last-child {
  break-after: auto;
}
/* The band's list: a dot leads every item, the row is pulled left by one dot and its two gaps (1.48em), and the band
   cuts off what sticks out of its text box. So a dot sits between two items and never starts or ends a line,
   wherever the list wraps. */
.band {
  overflow: clip;
  overflow-clip-margin: content-box;
  padding: 0.5em 0.6em;
  border-block: 1px solid var(--color-ink);
  background: var(--color-lilac);
  font-size: 15pt;
}
.run {
  display: flex;
  flex-wrap: wrap;
  row-gap: 0.25em;
  margin-left: -1.48em;
}
.item {
  display: flex;
  align-items: center;
}
.item::before {
  content: '';
  width: 0.28em;
  height: 0.28em;
  margin: 0 0.6em;
  background: var(--color-ink);
}
.pitch {
  max-width: 30ch;
  font-size: 24pt;
  line-height: 1.16;
}
.stat {
  font-size: 30pt;
}
.case-name {
  font-size: 40pt;
  text-wrap: balance;
}
.label {
  margin-bottom: 0.4rem;
  font-size: 18pt;
}
.section {
  margin-bottom: 0.6rem;
  font-size: 30pt;
}
.job {
  font-size: 13pt;
  line-height: 1.3;
}
.layer + .layer {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--color-ink);
}
.part {
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--color-ink);
}
.part--people {
  border-radius: 999px;
  background: var(--color-lilac);
}
.entry + .entry {
  margin-top: 0.55rem;
  padding-top: 0.55rem;
  border-top: 1px solid var(--color-ink);
}
a {
  text-decoration: none;
}
.proof {
  color: var(--color-ink);
  text-decoration: underline;
  overflow-wrap: anywhere;
}
</style>

<style>
/* Full-bleed sheets: no page margin, and keep the paper and lilac backgrounds in the PDF. */
@page {
  size: A4 landscape;
  margin: 0;
}
@media print {
  html {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
</style>
