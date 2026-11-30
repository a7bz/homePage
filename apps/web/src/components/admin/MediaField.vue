<script setup lang="ts">
import { computed } from "vue";
import { resolveMediaUrl } from "../../lib/media";

const props = defineProps<{
  modelValue: string;
  label: string;
  hint?: string;
  round?: boolean;
  /** 留空时预览的内置资源（相对路径） */
  fallback?: string;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const preview = computed(
  () => resolveMediaUrl(props.modelValue) || resolveMediaUrl(props.fallback),
);
</script>

<template>
  <label class="field">
    <span class="label">{{ label }}</span>
    <div class="flex items-center gap-2.5">
      <span
        class="media-preview"
        :class="{ round }"
        :style="preview ? { backgroundImage: `url(${preview})` } : undefined"
      >
        <svg v-if="!preview" class="h-4 w-4 text-faint" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 2v9.6l4-4 3 3 3.4-3.4L19 15V6H5Zm3.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />
        </svg>
      </span>
      <input
        :value="modelValue"
        class="input"
        :placeholder="hint"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </div>
  </label>
</template>
