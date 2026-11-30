<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { settings } from "../lib/settings";

const { t } = useI18n();

/* 进场动画每个会话只播一次：切换界面风格会重建 classic 布局，避免反复遮挡 */
const SEEN_KEY = "appLoaderSeen";
const seen = (() => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
})();

const hidden = ref(seen);

onMounted(() => {
  if (seen) return;
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* ignore */
  }
  const done = () => setTimeout(() => (hidden.value = true), 500);
  if (document.readyState === "complete") done();
  else window.addEventListener("load", done, { once: true });
  setTimeout(() => (hidden.value = true), 3500);
});
</script>

<template>
  <div id="loader-wrapper" :class="{ loaded: hidden }" aria-hidden="true">
    <div class="loader">
      <div class="loader-circle" />
      <div class="loader-text">
        <span class="name">{{ settings.siteName }}</span>
        <span class="tip">{{ t("loader.loading") }}</span>
      </div>
    </div>
    <div class="loader-section section-left" />
    <div class="loader-section section-right" />
  </div>
</template>

<style scoped>
#loader-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
  overflow: hidden;

  .loader {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    .loader-circle {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      border: 3px solid transparent;
      border-top-color: #fff;
      animation: spin 1.8s linear infinite;
      z-index: 2;
      position: relative;

      &::before {
        content: "";
        position: absolute;
        top: 5px;
        left: 5px;
        right: 5px;
        bottom: 5px;
        border-radius: 50%;
        border: 3px solid transparent;
        border-top-color: #a4a4a4;
        animation: spin-reverse 0.6s linear infinite;
      }

      &::after {
        content: "";
        position: absolute;
        top: 15px;
        left: 15px;
        right: 15px;
        bottom: 15px;
        border-radius: 50%;
        border: 3px solid transparent;
        border-top-color: #d3d3d3;
        animation: spin 1s linear infinite;
      }
    }

    .loader-text {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: #fff;
      z-index: 2;
      margin-top: 40px;
      font-size: 24px;

      .tip {
        margin-top: 6px;
        font-size: 18px;
        opacity: 0.6;
      }
    }
  }

  .loader-section {
    position: fixed;
    top: 0;
    width: 51%;
    height: 100%;
    background: #333;
    z-index: 1;
    transition: transform 0.5s 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);

    &.section-left {
      left: 0;
    }

    &.section-right {
      right: 0;
    }
  }

  &.loaded {
    visibility: hidden;
    transform: translateY(-100%);
    transition:
      transform 0.3s 1s ease-out,
      visibility 0.3s 1s ease-out;

    .loader-circle,
    .loader-text {
      opacity: 0;
      transition: opacity 0.3s ease-out;
    }

    .loader-section.section-left {
      transform: translateX(-100%);
    }

    .loader-section.section-right {
      transform: translateX(100%);
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes spin-reverse {
  to {
    transform: rotate(-360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loader-circle::before,
  .loader-circle::after {
    animation: none;
  }
}
</style>
