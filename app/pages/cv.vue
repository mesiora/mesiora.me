<script setup lang="ts">
import { cvCopy, profile, projects, sideProjects, siteUrl } from '~/data/site'

// Plain one-column CV for ATS parsers; scripts/print-pdf.ts prints this page to public/khom-cv.pdf.
// Client projects sit under the one employer, the usual shape for long agency tenure.
definePageMeta({ layout: false }) // no site header or footer in the printed CV
useHead({ title: 'Itsarachon Puansak (Khom), CV' })
useSeoMeta({ robots: 'noindex' }) // the PDF's source page; the site itself is what search results should show
</script>

<template>
  <main class="cv">
    <header>
      <h1 class="display">{{ profile.name }}</h1>
      <p class="role">{{ cvCopy.job.title }}</p>
      <!-- The site's own line, with the country named for readers abroad. -->
      <p>{{ profile.location.replace('Bangkok', 'Bangkok, Thailand') }}</p>
      <!-- Spaced, not piped: when the row wraps, no separator is left hanging at the end of a line. A real space
           follows each link, so a parser that reads the PDF's text in order never glues the email to the next one. -->
      <p class="links">
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>{{ ' ' }}
        <a :href="siteUrl">{{ bare(siteUrl) }}</a>{{ ' ' }}
        <a :href="profile.linkedin">{{ bare(profile.linkedin) }}</a>{{ ' ' }}
        <a :href="profile.github">{{ bare(profile.github) }}</a>{{ ' ' }}
        <a :href="profile.teamPage">{{ bare(profile.teamPage) }}</a>
      </p>
    </header>

    <section>
      <h2>Summary</h2>
      <p>{{ cvCopy.summary }}</p>
    </section>

    <section>
      <h2>Experience</h2>
      <h3>{{ cvCopy.job.company }}, {{ cvCopy.job.years }}</h3>
      <p class="meta">Current title: {{ cvCopy.job.title }}</p>
      <ul>
        <li v-for="d in cvCopy.duties" :key="d">{{ d }}</li>
      </ul>
      <div v-for="p in projects" :key="p.id" class="project">
        <h4>{{ p.name }}</h4>
        <p class="meta">{{ p.role }}, {{ p.years }}</p>
        <ul>
          <li v-for="b in p.cv" :key="b">{{ b }}</li>
        </ul>
        <p class="meta">Stack: {{ p.stack.join(', ') }}</p>
      </div>
      <p class="mt">{{ cvCopy.earlier }}</p>
    </section>

    <section>
      <h2>Skills</h2>
      <p v-for="s in cvCopy.skills" :key="s.label"><strong>{{ s.label }}:</strong> {{ s.items }}</p>
    </section>

    <section>
      <h2>Side projects</h2>
      <p v-for="s in sideProjects.filter((x) => x.onCv)" :key="s.name"><strong>{{ s.name }}</strong> ({{ s.years }}). {{ s.line }}<template v-if="s.link">{{ s.link.includes('gumroad.com') ? ' On Gumroad: ' : ' Live at ' }}<a :href="s.link">{{ bare(s.link) }}</a>.</template></p>
    </section>

    <section>
      <h2>Writing</h2>
      <p>
        <a :href="cvCopy.writing.url">{{ cvCopy.writing.title }}</a>, {{ cvCopy.writing.where }}
      </p>
    </section>

    <section>
      <h2>Education</h2>
      <p>{{ profile.education }}</p>
      <p><strong>Languages:</strong> {{ profile.languages }}</p>
    </section>
  </main>
</template>

<style scoped>
.cv {
  max-width: 46rem;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 4rem;
  font-size: 10pt;
  line-height: 1.35;
}
h1 {
  font-size: 30pt;
  /* The condensed face sets its words close. A little more room, or a parser that reads the PDF's text in order
     takes the name for one word. */
  word-spacing: 0.12em;
}
.links a {
  margin-right: 1.1em;
  white-space: nowrap;
}
.role {
  margin-top: 0.3rem;
  font-size: 13pt;
  font-weight: 600;
}
h2 {
  margin: 0.75rem 0 0.25rem;
  padding-bottom: 0.15rem;
  border-bottom: 1px solid var(--color-ink);
  font-size: 11pt;
  font-weight: 700;
  font-stretch: 87%;
  break-after: avoid;
}
h3,
h4 {
  font-weight: 700;
}
.meta {
  color: var(--color-muted);
}
.project {
  margin-top: 0.5rem;
  padding-left: 0.9rem;
  break-inside: avoid; /* a project never splits across the page break */
}
ul {
  margin-top: 0.15rem;
  padding-left: 1.1rem;
  list-style: disc;
}
.mt {
  margin-top: 0.4rem;
}
a {
  text-decoration: none;
}
/* In the scoped block on purpose: a global .cv rule loses to the scoped one and the screen padding leaks into the PDF. */
@media print {
  .cv {
    max-width: none;
    padding: 0;
  }
}
</style>

<style>
/* 0.5 inch all round: the smallest of the usual CV margins (0.5 to 1 inch). */
@page {
  size: A4;
  margin: 12.7mm;
}
@media print {
  html {
    background: #fff;
  }
}
</style>
