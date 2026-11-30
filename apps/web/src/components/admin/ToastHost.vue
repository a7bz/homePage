<script setup lang="ts">
import { dismissToast, toasts } from "../../lib/toast";

const icons: Record<string, string> = {
  success: "M9.6 16.2 5.4 12l-1.4 1.4 5.6 5.6L20.6 8 19.2 6.6 9.6 16.2Z",
  error: "M12 2 1 21h22L12 2Zm0 5.5 7.4 11.5H4.6L12 7.5ZM11 10v5h2v-5h-2Zm0 6v2h2v-2h-2Z",
  info: "M11 9h2V7h-2v2Zm0 8h2v-6h-2v6ZM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z",
};
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack">
      <TransitionGroup name="toast">
        <div v-for="item in toasts" :key="item.id" class="toast" :class="`toast-${item.kind}`">
          <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path :d="icons[item.kind]" />
          </svg>
          <span class="min-w-0 flex-1">{{ item.message }}</span>
          <button type="button" class="toast-close" aria-label="close" @click="dismissToast(item.id)">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z" />
            </svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
