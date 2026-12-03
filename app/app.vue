<script setup lang="ts">
import archivoLatin from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url'
import { siteUrl } from '~/data/site'

// Site-wide defaults for search results and link cards; a page's own useSeoMeta overrides title and description.
const route = useRoute()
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
  ogUrl: () => siteUrl + route.path,
  ogImage: `${siteUrl}/og.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Khom Puansak, Architect and Lead Web Developer',
  twitterCard: 'summary_large_image',
})
useHead({
  link: [
    { rel: 'canonical', href: () => siteUrl + route.path },
    // Start the font with the HTML instead of after the CSS, so it is often there before the first paint.
    { rel: 'preload', as: 'font', type: 'font/woff2', href: archivoLatin, crossorigin: '' },
  ],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
