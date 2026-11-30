<script setup lang="ts">
defineProps<{ modelValue: boolean; label?: string }>();
const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
</script>

<template>
  <button
    type="button"
    class="switch-row"
    role="switch"
    :aria-checked="modelValue"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="switch" :class="{ on: modelValue }"><span class="knob" /></span>
    <span class="min-w-0 flex-1 text-left text-sm text-muted">{{ label }}</span>
  </button>
</template>
