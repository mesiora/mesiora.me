<script setup lang="ts">
import type { NuxtError } from '#app'
import { profile } from '~/data/site'

const props = defineProps<{ error: NuxtError }>()
const missing = props.error.statusCode === 404
useHead({ title: missing ? 'Page not found' : 'This page broke' })
</script>

<template>
  <NuxtLayout>
    <section class="px-5 pt-10 pb-8 sm:px-8">
      <p class="text-muted">Error {{ error.statusCode }}</p>
      <h1 class="display mt-4 text-[clamp(3rem,12vw,10rem)]">{{ missing ? 'No page here' : 'This page broke' }}</h1>
      <p class="mt-6 max-w-[40ch] text-[1.3rem] leading-snug">
        {{ missing ? 'The link may be old or mistyped.' : 'Something went wrong while loading it.' }}
        The selected work is one click away.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <NuxtLink class="btn btn--solid" to="/#work">See the selected work</NuxtLink>
        <a class="btn" :href="`mailto:${profile.email}`">Email me</a>
      </div>
    </section>
  </NuxtLayout>
</template>
