<script setup lang="ts">
import { onBeforeUnmount, watch } from "vue";

const props = defineProps<{
  open: boolean;
  title: string;
  hint?: string;
  wide?: boolean;
}>();

const emit = defineEmits<{ close: [] }>();

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && props.open) {
    event.stopPropagation();
    emit("close");
  }
}

window.addEventListener("keydown", onKeydown);

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? "hidden" : "";
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet-backdrop" @click.self="emit('close')">
        <section class="sheet" :class="{ 'sheet-wide': wide }" role="dialog" aria-modal="true">
          <header class="sheet-head">
            <div class="min-w-0">
              <h2 class="truncate text-base font-semibold text-fg">{{ title }}</h2>
              <p v-if="hint" class="mt-0.5 truncate text-xs text-faint">{{ hint }}</p>
            </div>
            <button type="button" class="icon-btn shrink-0" aria-label="close" @click="emit('close')">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z" />
              </svg>
            </button>
          </header>

          <div class="sheet-body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="sheet-footer">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
