<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import AppIcon from "../AppIcon.vue";
import { iconOptions } from "../../lib/icons";

const props = defineProps<{ modelValue: string; placeholder?: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const { t } = useI18n();

const root = ref<HTMLElement | null>(null);
const open = ref(false);
const query = ref("");

const current = computed(() => props.modelValue || props.placeholder || "link");
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? iconOptions.filter((name) => name.includes(q)) : iconOptions;
});

function pick(name: string) {
  emit("update:modelValue", name);
  open.value = false;
  query.value = "";
}

function onPointerDown(event: MouseEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) {
    open.value = false;
  }
}

onMounted(() => document.addEventListener("mousedown", onPointerDown));
onBeforeUnmount(() => document.removeEventListener("mousedown", onPointerDown));
</script>

<template>
  <div ref="root" class="icon-picker">
    <button type="button" class="icon-picker-trigger" @click="open = !open">
      <span class="icon-tile h-7 w-7 shrink-0">
        <AppIcon :name="modelValue || 'link'" class="h-3.5 w-3.5 text-fg" />
      </span>
      <span class="min-w-0 flex-1 truncate text-left font-mono text-xs text-muted">
        {{ current }}
      </span>
      <svg class="h-3.5 w-3.5 shrink-0 text-faint transition" :class="{ 'rotate-180': open }" viewBox="0 0 24 24" fill="currentColor">
        <path d="m6 9 6 6 6-6Z" />
      </svg>
    </button>

    <Transition name="fade">
      <div v-if="open" class="icon-picker-pop">
        <input v-model="query" class="input mb-2 !py-1.5 text-xs" :placeholder="t('admin.iconSearch')" />
        <div class="icon-picker-grid">
          <button
            v-for="name in filtered"
            :key="name"
            type="button"
            class="icon-option"
            :class="{ active: name === modelValue }"
            :title="name"
            @click="pick(name)"
          >
            <AppIcon :name="name" class="h-4 w-4" />
          </button>
        </div>
        <p v-if="!filtered.length" class="py-3 text-center text-xs text-faint">—</p>
      </div>
    </Transition>
  </div>
</template>
