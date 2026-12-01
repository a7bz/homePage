<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import Hitokoto from "./Hitokoto.vue";
import TimeCapsuleCard from "./TimeCapsuleCard.vue";
import TimeCapsule from "./TimeCapsule.vue";

const { t } = useI18n();

const emit = defineEmits<{ openSettings: []; openPlayer: [] }>();

/* 盒子开启状态（点击简介卡片切换，同 imsyy/home boxOpenState）*/
const boxOpen = defineModel<boolean>("box", { default: false });

const closeShow = ref(false);

/** 触屏设备没有 hover，角标需常驻显示，否则盒子无法关闭 / 进设置 */
const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
</script>

<template>
  <div class="function" :class="{ 'box-mode': boxOpen }">
    <!-- 默认：一言 + 时间天气 -->
    <template v-if="!boxOpen">
      <div class="col left">
        <Hitokoto @open-player="emit('openPlayer')" />
      </div>
      <div class="col right cards">
        <div class="time">
          <TimeCapsuleCard />
        </div>
      </div>
    </template>

    <!-- 盒子模式：时光胶囊 -->
    <template v-else>
      <div class="box cards" @mouseenter="closeShow = true" @mouseleave="closeShow = false">
        <Transition name="fade">
          <div v-show="closeShow || isTouch" class="corners">
            <svg
              class="corner corner-setting"
              viewBox="0 0 24 24"
              fill="currentColor"
              :title="t('settings.title')"
              @click="emit('openSettings')"
            >
              <path d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.5a.5.5 0 0 0 .1-.7l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.3 1a7.6 7.6 0 0 0-1.7-1l-.3-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.3 2.5c-.6.2-1.2.6-1.7 1l-2.3-1a.5.5 0 0 0-.6.2L3.1 8.8a.5.5 0 0 0 .1.7l2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5a.5.5 0 0 0-.1.7l1.9 3.3c.1.2.4.3.6.2l2.3-1c.5.4 1.1.7 1.7 1l.3 2.5c0 .2.3.4.5.4h3.8c.2 0 .5-.2.5-.4l.3-2.5c.6-.2 1.2-.6 1.7-1l2.3 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.7l-2-1.5ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
            </svg>
            <svg
              class="corner corner-close"
              viewBox="0 0 24 24"
              fill="currentColor"
              :title="t('settings.close')"
              @click="boxOpen = false"
            >
              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 12.1-1.4 1.4L12 13.4l-2.1 2.1-1.4-1.4 2.1-2.1-2.1-2.1 1.4-1.4 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1Z" />
            </svg>
          </div>
        </Transition>
        <div class="content">
          <TimeCapsule />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.function {
  display: flex;
  gap: 0.75rem;

  /* 默认模式：固定高度（同参考项目 165px 功能区） */
  &:not(.box-mode) {
    height: 165px;
  }

  /* 盒子模式：占满右侧区域（同参考项目 Box 80% 高度） */
  &.box-mode {
    height: min(52vh, 480px);
  }

  .col {
    width: 50%;
    min-width: 0;
    height: 100%;
  }

  .right {
    padding: 1.1rem 1.25rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    animation: fade 0.5s;
  }

  .box {
    flex: 1;
    min-width: 0;
    height: 100%;
    position: relative;
    padding: 0.9rem 1.25rem;
    overflow-y: auto;
    animation: fade 0.5s;

    /* 角标：设置按钮在右 56px、关闭按钮在右 14px，尺寸 28px（同参考项目 Box） */
    .corner {
      position: absolute;
      top: 14px;
      width: 28px;
      height: 28px;
      color: #ffffff60;
      cursor: pointer;
      transition:
        transform 0.3s,
        opacity 0.3s;

      &:hover {
        transform: scale(1.2);
        color: #ffffff90;
      }

      &:active {
        transform: scale(1);
      }
    }

    .corners {
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      height: 0;
      z-index: 2;
    }

    .corner-setting {
      right: 56px;
    }

    .corner-close {
      right: 14px;
    }

    /* 触屏：放大角标点击区域并常驻显示 */
    @media (hover: none) {
      .corner {
        width: 36px;
        height: 36px;
        padding: 4px;
      }

      .corner-setting {
        right: 60px;
      }

      .corner-close {
        right: 12px;
      }
    }

    .content {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      padding: 30px;
    }
  }

  /* ≤10px：隐藏一言、时间天气卡片全宽（同参考项目） */
  @media (max-width: 910px) {
    &:not(.box-mode) {
      height: auto;

      .col.left {
        display: none;
      }

      .col.right {
        width: 100%;
      }
    }
  }

  @media (max-width: 720px) {
    &:not(.box-mode) {
      flex-direction: column;

      .col {
        width: 100%;
        height: auto;
      }

      .col.left {
        display: block;
      }
    }

    &.box-mode {
      height: auto;

      .box {
        max-height: 320px;

        .content {
          padding: 34px 8px 14px;
        }
      }
    }
  }
}
</style>
