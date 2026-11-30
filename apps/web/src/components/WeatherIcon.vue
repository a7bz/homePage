<script setup lang="ts">
defineProps<{ name: string }>();
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'sun'">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </template>
    <template v-else-if="name === 'cloud-sun'">
      <path d="M12 4v1.5M5.5 7.5 6.6 8.6M18.5 7.5l-1.1 1.1M4 13h1.5M18.5 13H20" />
      <circle cx="12" cy="11" r="3" />
      <path d="M8 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.3A2.8 2.8 0 0 0 8 20Z" />
    </template>
    <template v-else-if="name === 'cloud'">
      <path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.2 3.2 0 0 0 7 18Z" />
    </template>
    <template v-else-if="name === 'rain'">
      <path d="M7 16h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.2 3.2 0 0 0 7 16Z" />
      <path d="M8 19l-1 2m5-2-1 2m5-2-1 2" />
    </template>
    <template v-else-if="name === 'snow'">
      <path d="M7 16h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.2 3.2 0 0 0 7 16Z" />
      <path d="M8 19h.01M12 19h.01M16 19h.01M10 21h.01M14 21h.01" />
    </template>
    <template v-else-if="name === 'storm'">
      <path d="M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.2 3.2 0 0 0 7 15Z" />
      <path d="M13 12l-2 4h3l-2 4" />
    </template>
    <template v-else>
      <path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.2 3.2 0 0 0 7 18Z" />
    </template>
  </svg>
</template>
