<script setup lang="ts">
defineProps<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  busy?: boolean;
}>();

const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-backdrop" @click.self="emit('cancel')">
        <div class="modal" role="alertdialog" aria-modal="true">
          <h2 class="text-base font-semibold text-fg">{{ title }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ message }}</p>
          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn btn-outline" @click="emit('cancel')">
              {{ cancelLabel }}
            </button>
            <button
              type="button"
              class="btn"
              :class="danger ? 'btn-danger-solid' : 'btn-primary'"
              :disabled="busy"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
