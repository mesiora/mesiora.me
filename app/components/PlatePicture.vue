<script setup lang="ts">
// A retro press-photo plate from public/plates/<id>{,-1152,-768}.{avif,webp}. One that is not lazy is the page's main
// picture and its largest paint, so the browser is told to fetch it ahead of the scripts.
defineProps<{ id: string; alt: string; sizes: string; lazy?: boolean }>()
</script>

<template>
  <!-- AVIF is a third smaller than WebP for these halftone dots; WebP stays for browsers without AVIF. -->
  <picture class="block">
    <source
      type="image/avif"
      :srcset="`/plates/${id}-768.avif 768w, /plates/${id}-1152.avif 1152w, /plates/${id}.avif 1536w`"
      :sizes="sizes"
    />
    <img
      :src="`/plates/${id}-1152.webp`"
      :srcset="`/plates/${id}-768.webp 768w, /plates/${id}-1152.webp 1152w, /plates/${id}.webp 1536w`"
      :sizes="sizes"
      width="1536"
      height="1024"
      :alt="alt"
      :loading="lazy ? 'lazy' : undefined"
      :fetchpriority="lazy ? undefined : 'high'"
      class="plate h-auto w-full"
    />
  </picture>
</template>

<style scoped>
/* Ink on the page's paper: the picture's light greys take the paper colour instead of sitting on it as a grey box. */
.plate {
  mix-blend-mode: multiply;
}
</style>
