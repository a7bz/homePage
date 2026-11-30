<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useHitokoto } from "../composables/useHitokoto";
import { settings, tracks } from "../lib/settings";

const { t } = useI18n();
const { text, from, refresh } = useHitokoto();

/* 悬停时显示"打开播放器"浮层（同参考项目 Hitokoto） */
const hover = ref(false);
const emit = defineEmits<{ openPlayer: [] }>();

/* 播放器可用性（同参考项目 musicIsOk） */
const musicOk = () => settings.musicEnabled && tracks.length > 0;
</script>

<template>
  <div
    class="hitokoto cards"
    :title="t('hitokoto.refresh')"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    @click="refresh"
  >
    <Transition name="fade">
      <div v-if="hover && musicOk()" class="open-music" @click.stop="emit('openPlayer')">
        <svg class="m-icon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 18V6l10-2v12" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="16" cy="16" r="3" />
        </svg>
        <span>{{ t("hitokoto.openMusic") }}</span>
      </div>
    </Transition>
    <Transition name="fade" mode="out-in">
      <div :key="text" class="content">
        <span class="text">{{ text || t("hitokoto.loading") }}</span>
        <span v-if="from" class="from">-「&nbsp;{{ from }}&nbsp;」</span>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.hitokoto {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 1.25rem;
  cursor: pointer;
  animation: fade 0.5s;
  overflow: hidden;

  /* 打开播放器浮层（同参考项目） */
  .open-music {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px 0;
    background: #00000026;
    border-radius: 8px 8px 0 0;
    cursor: pointer;

    .m-icon {
      width: 18px;
      height: 18px;
      display: block;
      margin-right: 8px;
    }

    span {
      font-size: 0.95rem;
      color: #efefef;
    }
  }

  .content {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;

    .text {
      font-size: 1.05rem;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.95);
      word-break: break-all;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
    }

    .from {
      margin-top: 0.6rem;
      font-weight: 600;
      align-self: flex-end;
      font-size: 1rem;
      color: rgba(255, 255, 255, 0.75);
    }
  }
}
</style>
