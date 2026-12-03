<script setup lang="ts">
import { projects } from '~/data/site'

const route = useRoute()
const studies = projects.filter((p) => p.study)
const index = studies.findIndex((p) => p.id === route.params.id)
if (index < 0) throw createError({ statusCode: 404, statusMessage: 'No case study with that name', fatal: true })
const p = studies[index]!
const study = p.study!
const next = studies[(index + 1) % studies.length]!

const title = `${p.name}, a case study by Khom`
useSeoMeta({ title, ogTitle: title, description: p.line, ogDescription: p.line })
</script>

<template>
  <article>
    <section class="px-5 pt-8 pb-10 sm:px-8 sm:pt-12">
      <p class="text-muted"><NuxtLink to="/#work">Selected work</NuxtLink> / {{ p.years }}</p>
      <!-- Words never break at their own hyphen: "Central-" alone on a line reads badly. -->
      <h1 class="display mt-4 max-w-[16ch] text-[clamp(2.4rem,10vw,9rem)] [text-wrap:balance]">
        <template v-for="w in p.name.split(' ')" :key="w"><span class="whitespace-nowrap">{{ w }}</span>{{ ' ' }}</template>
      </h1>
    </section>

    <dl class="meta grid border-y px-5 sm:px-8 lg:grid-cols-12">
      <div class="py-4 lg:col-span-3 lg:pr-5">
        <dt class="text-muted">Role</dt>
        <dd>{{ p.role }}</dd>
      </div>
      <div class="py-4 lg:col-span-2 lg:px-5">
        <dt class="text-muted">Years</dt>
        <dd>{{ p.years }}</dd>
      </div>
      <div class="py-4 lg:col-span-4 lg:px-5">
        <dt class="text-muted">Stack</dt>
        <dd>{{ p.stack.join(', ') }}</dd>
      </div>
      <div v-if="p.numbers.length" class="py-4 lg:col-span-3 lg:pl-5">
        <dt class="text-muted">In numbers</dt>
        <dd v-for="n in p.numbers" :key="n">{{ n }}</dd>
      </div>
    </dl>

    <!-- The plate, set like a newspaper photo under the byline row, so role and stack stay on the first screen:
         picture on the right eight columns, credit on the left. The credit says it is generated, so no one takes it
         for a real archive photo of the client. -->
    <figure v-if="study.plate" class="grid gap-3 px-5 py-10 sm:px-8 lg:grid-cols-12 lg:gap-x-6">
      <!-- AVIF is a third smaller than WebP for these halftone dots; WebP stays for browsers without AVIF. -->
      <picture class="block lg:col-span-8 lg:col-start-5 lg:row-start-1">
        <source
          type="image/avif"
          :srcset="`/plates/${p.id}-768.avif 768w, /plates/${p.id}-1152.avif 1152w, /plates/${p.id}.avif 1536w`"
          sizes="(min-width: 1024px) 62vw, 100vw"
        />
        <img
          :src="`/plates/${p.id}-1152.webp`"
          :srcset="`/plates/${p.id}-768.webp 768w, /plates/${p.id}-1152.webp 1152w, /plates/${p.id}.webp 1536w`"
          sizes="(min-width: 1024px) 62vw, 100vw"
          width="1536"
          height="1024"
          :alt="study.plate"
          class="plate h-auto w-full"
        />
      </picture>
      <figcaption class="text-muted lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:self-end">
        Illustration, AI-generated in the style of a 1960s press photo.
      </figcaption>
    </figure>

    <section class="grid gap-6 px-5 py-14 sm:px-8 lg:grid-cols-12">
      <h2 class="display text-[clamp(2.25rem,4.5vw,4rem)] lg:col-span-4">The job</h2>
      <div class="lg:col-span-8">
        <p class="max-w-[34ch] text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.2]">{{ study.job }}</p>
        <a v-if="p.link" class="btn mt-8" :href="p.link">
          {{ p.link.includes('github.com') ? 'Public repo on GitHub' : 'Client case study on outsourcify.net' }}
        </a>
      </div>
    </section>

    <section class="grid gap-6 border-t px-5 py-14 sm:px-8 lg:grid-cols-12">
      <h2 class="display text-[clamp(2.25rem,4.5vw,4rem)] lg:col-span-4">What I built</h2>
      <ul class="border-t lg:col-span-8">
        <li v-for="b in p.built" :key="b" class="border-b py-3 text-[1.15rem]">{{ b }}</li>
      </ul>
    </section>

    <section class="border-t px-5 py-14 sm:px-8">
      <h2 class="display text-[clamp(2.25rem,4.5vw,4rem)]">How it works</h2>
      <div :class="['notes mt-8 grid gap-y-8 border-t pt-8 sm:grid-cols-2 sm:gap-x-8 lg:gap-x-0', study.notes.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4']">
        <div v-for="n in study.notes" :key="n.title" class="note">
          <h3 class="display text-[1.9rem]">{{ n.title }}</h3>
          <p class="mt-3">{{ n.text }}</p>
        </div>
      </div>
    </section>

    <section class="grid gap-6 border-t px-5 py-14 sm:px-8 lg:grid-cols-12">
      <div class="lg:col-span-4">
        <h2 class="display text-[clamp(2.25rem,4.5vw,4rem)]">The system</h2>
        <p v-if="study.systemNote" class="mt-3 text-muted">{{ study.systemNote }}</p>
      </div>
      <!-- Read top to bottom: who uses it, then each layer under it. -->
      <ol class="lg:col-span-8">
        <li v-for="(row, i) in study.system" :key="row.label" class="layer grid gap-3 sm:grid-cols-[9rem_1fr]">
          <span class="pt-2 text-muted">{{ row.label }}</span>
          <ul class="flex flex-wrap gap-2">
            <li v-for="part in row.parts" :key="part" :class="['part', i === 0 && 'part--people']">{{ part }}</li>
          </ul>
        </li>
      </ol>
    </section>

    <nav aria-label="Next case study" class="border-t px-5 pt-8 sm:px-8">
      <p class="text-muted">Next case study</p>
      <NuxtLink :to="`/work/${next.id}`" class="display mt-2 block text-[clamp(2.4rem,7vw,6rem)] no-underline hover:text-muted [text-wrap:balance]">
        {{ next.name }}
      </NuxtLink>
    </nav>
  </article>
</template>

<style scoped>
/* Ink on the page's paper: the picture's light greys take the paper colour instead of sitting on it as a grey box. */
.plate {
  mix-blend-mode: multiply;
}
.meta > div + div {
  border-top: 1px solid var(--color-ink);
}
@media (min-width: 1024px) {
  .meta > div + div {
    border-top: 0;
    border-left: 1px solid var(--color-ink);
  }
  .note + .note {
    border-left: 1px solid var(--color-ink);
    padding-left: 1.25rem;
  }
  .note:not(:last-child) {
    padding-right: 1.25rem;
  }
}
.layer + .layer::before {
  content: '';
  display: block;
  grid-column: 1 / -1;
  height: 1.25rem;
  margin-left: 1.5rem;
  border-left: 1px solid var(--color-ink);
}
@media (min-width: 640px) {
  .layer + .layer::before {
    grid-column: 2;
  }
}
.part {
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--color-ink);
  background: var(--color-paper);
}
.part--people {
  border-radius: 999px;
  background: var(--color-lilac);
}
</style>
