<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{ modelValue: string[]; max?: number; placeholder?: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string[]] }>();

const draft = ref("");

function commit() {
  const value = draft.value.trim().replace(/,$/, "");
  if (!value) return;
  const limit = props.max ?? 8;
  if (props.modelValue.includes(value) || props.modelValue.length >= limit) {
    draft.value = "";
    return;
  }
  emit("update:modelValue", [...props.modelValue, value]);
  draft.value = "";
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    commit();
  } else if (event.key === "Backspace" && !draft.value && props.modelValue.length) {
    emit("update:modelValue", props.modelValue.slice(0, -1));
  }
}

function remove(tag: string) {
  emit("update:modelValue", props.modelValue.filter((item) => item !== tag));
}
</script>

<template>
  <div class="tag-input">
    <span v-for="tag in modelValue" :key="tag" class="chip">
      {{ tag }}
      <button type="button" class="chip-x" :aria-label="`remove ${tag}`" @click="remove(tag)">
        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z" />
        </svg>
      </button>
    </span>
    <input
      v-model="draft"
      class="tag-input-field"
      :placeholder="modelValue.length ? '' : placeholder"
      @keydown="onKeydown"
      @blur="commit"
    />
  </div>
</template>
