<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import GithubContributions from "./GithubContributions.vue";

defineProps<{ show: boolean; username: string }>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") emit("close");
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <Transition name="fade">
    <section v-if="show" class="gh-modal" @click="emit('close')">
      <div class="panel" @click.stop>
        <div class="title">
          <span>{{ t("github.title") }}</span>
          <svg
            class="close"
            viewBox="0 0 24 24"
            fill="currentColor"
            :aria-label="t('settings.close')"
            @click="emit('close')"
          >
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 12.1-1.4 1.4L12 13.4l-2.1 2.1-1.4-1.4 2.1-2.1-2.1-2.1 1.4-1.4 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1Z" />
          </svg>
        </div>
        <GithubContributions :username="username" />
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.gh-modal {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background-color: #00000080;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  z-index: 60;
  animation: fade 0.3s;

  .panel {
    position: relative;
    width: min(880px, 100%);
    max-height: 84vh;
    overflow-y: auto;
    padding: 1.5rem;
    border-radius: 12px;
    background: rgb(255 255 255 / 14%);
    animation: fade-up 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.1rem;
    font-size: 1.1rem;
    color: #fff;

    .close {
      width: 26px;
      height: 26px;
      color: #ffffff60;
      cursor: pointer;
      transition: transform 0.3s, color 0.3s;

      &:hover {
        transform: scale(1.2);
        color: #ffffff90;
      }

      &:active {
        transform: scale(1);
      }
    }
  }

  @media (max-width: 640px) {
    padding: 0.75rem;

    .panel {
      padding: 1.1rem;
      max-height: 88vh;
    }
  }
}
</style>
