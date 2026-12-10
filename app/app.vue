<script setup lang="ts">
import archivoLatin from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url'
import { siteUrl } from '~/data/site'

// Site-wide defaults for search results and link cards; a page's own useSeoMeta overrides title and description.
const route = useRoute()
// /work/x/ and /work/x are one page: both name the address without the slash as their own.
const address = computed(() => siteUrl + route.path.replace(/(.)\/$/, '$1'))
const title = 'Khom Puansak, Architect and Lead Web Developer'
const description =
  'Itsarachon "Khom" Puansak builds web platforms with Symfony and Nuxt: a university registration system, central-bank services, LNG dashboards.'
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogSiteName: 'Khom Puansak',
  ogUrl: address,
  ogImage: `${siteUrl}/og.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Khom Puansak, Architect and Lead Web Developer',
  twitterCard: 'summary_large_image',
})
useHead({ link: [{ rel: 'canonical', href: address }] })
// Start the font with the HTML instead of after the CSS, so it is often there before the first paint. Written by the
// server only: in the browser the same import resolves to a full URL, and a second preload tag would be added.
if (import.meta.server) useHead({ link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: archivoLatin, crossorigin: '' }] })
// The commit this page was built from (nuxt.config.ts). Server only too: in the browser's bundle the hash would
// rename the largest script at every commit, and returning visitors would download it again each time.
if (import.meta.server) useHead({ meta: [{ name: 'revision', content: useRuntimeConfig().revision }] })
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
