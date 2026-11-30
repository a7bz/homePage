<script setup lang="ts">
import { computed } from "vue";
import { iconPaths } from "../lib/icons";

const props = defineProps<{ name: string }>();

const d = computed(() => iconPaths[props.name.toLowerCase()] ?? iconPaths.link);
</script>

<template>
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path :d="d" />
  </svg>
</template>
