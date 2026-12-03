<script setup lang="ts">
// Newspaper dateline over the hero: today in Bangkok, and the same moment where the visitor is.
// Filled in the browser only: a time baked in at build would be wrong, so the server prints the edition line alone.
const now = ref<Date | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = new Date()
  timer = setInterval(() => (now.value = new Date()), 20_000)
})
onBeforeUnmount(() => clearInterval(timer))

const fmt = (o: Intl.DateTimeFormatOptions, zone?: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', ...o }).format(now.value!)
const date = computed(() => now.value && fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Asia/Bangkok'))
const time = computed(() => {
  if (!now.value) return null
  const hm = { hour: '2-digit', minute: '2-digit' } as const
  const bkk = fmt(hm, 'Asia/Bangkok')
  const here = fmt(hm)
  if (here === bkk) return `${bkk} in Bangkok, the same as yours`
  // Name the visitor's day only when it differs, as it does for the Americas most mornings.
  const day = fmt({ weekday: 'long' }) === fmt({ weekday: 'long' }, 'Asia/Bangkok') ? '' : ` ${fmt({ weekday: 'long' })}`
  // Kept short: the longest case (a Wednesday) must still fit one line on a 375px phone.
  return `${bkk} in Bangkok, ${here}${day} your time`
})
</script>

<template>
  <!-- Two lines on phones from the first paint, so filling in the time never moves the page. -->
  <p class="display flex flex-col border-b px-5 py-2 text-[1.05rem] sm:flex-row sm:justify-between sm:gap-6 sm:px-8">
    <!-- The sr-only commas keep screen readers from running the three parts together. -->
    <span>Bangkok edition<span class="sr-only">,</span></span>
    <span v-if="date" class="hidden md:inline">{{ date }}<span class="sr-only">,</span></span>
    <span>{{ time ?? 'UTC+7' }}</span>
  </p>
</template>
