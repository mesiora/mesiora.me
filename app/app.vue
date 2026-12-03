<script setup lang="ts">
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
useHead({ link: [{ rel: 'canonical', href: () => siteUrl + route.path }] })
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
