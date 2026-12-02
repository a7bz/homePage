<script setup lang="ts">
/**
 * 展示页（Classic）——原版左右分栏布局。
 *
 * 与 `HomeNeon.vue` 共用同一份数据源（projects / categories / socials），
 * 但使用早期版本的组件树：头像 + 简介卡 + 社交入口 / 一言 + 时钟天气 + 站点卡片。
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { settings, typingPhrases } from "../lib/settings";
import { useSiteData } from "../composables/useSiteData";
import { useTyping } from "../composables/useTyping";
import { helloInit, checkDays } from "../lib/greeting";
import cursorInit from "../lib/cursor";
import AppLoader from "../components/AppLoader.vue";
import CoverBackground from "../components/CoverBackground.vue";
import MessageCard from "../components/MessageCard.vue";
import SocialLinks from "../components/SocialLinks.vue";
import FuncArea from "../components/FuncArea.vue";
import SiteLinks from "../components/SiteLinks.vue";
import SiteFooter from "../components/SiteFooter.vue";
import MusicPlayer from "../components/MusicPlayer.vue";
import TopControls from "../components/TopControls.vue";
import MoreSet from "../components/MoreSet.vue";
import GithubContributionsModal from "../components/GithubContributionsModal.vue";
import DataErrorNotice from "../components/home/DataErrorNotice.vue";

const { t } = useI18n();

const { grouped, error: sitesError, refetch: refetchSites } = useSiteData();

const { text: typed } = useTyping(typingPhrases);

/** 移动端左右栏切换 */
const mobileOpenState = ref(false);

/** 盒子（时光胶囊）开关，点击简介卡片切换 */
const boxOpen = ref(false);

/** 全局设置面板 */
const settingsOpen = ref(false);

/** GitHub 贡献图（点击头像打开） */
const githubOpen = ref(false);

/** 站名首字（移动端顶部 Logo） */
const siteNameMain = computed(() => {
  const name = settings.siteName.trim();
  return name ? name.slice(0, Math.min(name.length, 6)) : "Home";
});

let destroyCursor: (() => void) | null = null;

onMounted(() => {
  destroyCursor = cursorInit();
  setTimeout(() => helloInit(t), 1200);
  checkDays();
});

onUnmounted(() => destroyCursor?.());

/** 播放器实例（一言卡片「打开播放器」浮层用） */
const playerRef = ref<{ toggleList?: () => void } | null>(null);
function openPlayer() {
  playerRef.value?.toggleList?.();
}
</script>

<template>
  <AppLoader />
  <CoverBackground />
  <TopControls with-settings @settings="settingsOpen = true" />

  <main id="main" class="classic-main">
    <div class="classic-container">
      <section class="classic-all">
        <!-- ============ 左侧 ============ -->
        <div :class="mobileOpenState ? 'classic-left hidden' : 'classic-left'">
          <MessageCard
            clickable
            :avatar-clickable="Boolean(settings.githubUsername)"
            @click="boxOpen = !boxOpen"
            @avatar-click="githubOpen = true"
          >
            <p class="cursor-blink">{{ typed }}</p>
          </MessageCard>
          <SocialLinks />
        </div>

        <!-- ============ 右侧 ============ -->
        <div :class="mobileOpenState ? 'classic-right' : 'classic-right hidden'">
          <div class="classic-mobile-logo" @click="mobileOpenState = false">
            <span class="bg">{{ siteNameMain }}</span>
          </div>
          <FuncArea v-model:box="boxOpen" @open-settings="settingsOpen = true" @open-player="openPlayer" />
          <DataErrorNotice v-if="sitesError && !grouped.length" :retry="refetchSites" />
          <SiteLinks v-show="!boxOpen" :groups="grouped" />
        </div>
      </section>

      <!-- 移动端切换按钮 -->
      <button
        type="button"
        class="classic-mobile-menu"
        :aria-label="t('menu.toggle')"
        @click="mobileOpenState = !mobileOpenState"
      >
        <svg v-if="mobileOpenState" class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
        <svg v-else class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span class="label">{{ mobileOpenState ? t("nav.home") : t("nav.projects") }}</span>
      </button>

      <SiteFooter class="classic-footer-dock" />
    </div>
  </main>

  <MusicPlayer ref="playerRef" />
  <MoreSet :show="settingsOpen" @close="settingsOpen = false" />
  <GithubContributionsModal
    :show="githubOpen"
    :username="settings.githubUsername"
    @close="githubOpen = false"
  />
</template>

<style scoped>
.classic-main {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: scale(1.2);
  transition: transform 0.3s;
  animation: fade-blur-main-in 0.65s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.5s forwards;
}

.classic-container {
  width: min(1180px, 100%);
  padding: 0 1.25rem;
  display: flex;
  flex-direction: column;
}

.classic-all {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
  min-height: min(680px, 94svh);
  width: 100%;
}

.classic-left {
  width: 45%;
  min-width: 0;
}

.classic-right {
  width: 55%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  justify-content: center;
}

.classic-footer-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  margin-top: 0;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

@media (max-width: 900px) {
  .classic-main {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 100svh;
    animation: none;
    transform: none;
  }

  .classic-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: calc(7.5rem + env(safe-area-inset-top, 0px)) 1.25rem
      calc(6.5rem + env(safe-area-inset-bottom, 0px));
  }

  .classic-all {
    /* 内容不足一屏时垂直居中（同参考项目 100vh 居中布局）；超出时自然顶对齐并滚动 */
    margin-block: auto;
    flex-direction: column;
    min-height: 0;
    gap: 2.25rem;
  }

  .classic-left,
  .classic-right {
    width: 100%;
  }

  .classic-left.hidden,
  .classic-right.hidden {
    display: none;
  }

  .classic-mobile-logo {
    display: block;
    position: fixed;
    top: calc(max(3.4rem, 8svh) + env(safe-area-inset-top, 0px));
    left: 0;
    width: 100%;
    padding: 0 4.5rem;
    text-align: center;
    font-family: "Pacifico-Regular", "Pacifico", cursive;
    font-size: 2.15rem;
    line-height: 1.2;
    color: #fff;
    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.45);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: pointer;
    animation: fade 0.5s;
    z-index: 10;

    .bg {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .classic-mobile-logo:active {
    transform: scale(0.95);
  }

  .classic-mobile-menu {
    position: fixed;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 0.35rem;
    bottom: calc(3.2rem + env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    min-width: 84px;
    height: 44px;
    padding: 0 0.9rem;
    background: rgb(0 0 0 / 32%);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgb(255 255 255 / 16%);
    border-radius: 999px;
    color: #efefef;
    cursor: pointer;
    transition: transform 0.25s, background-color 0.25s;
    animation: fade 0.5s;
    z-index: 11;
  }

  .classic-mobile-menu .i {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .classic-mobile-menu .label {
    font-size: 0.78rem;
    line-height: 1;
    white-space: nowrap;
  }

  .classic-mobile-menu:active {
    transform: translateX(-50%) scale(0.95);
  }
}

@media (max-width: 400px) {
  .classic-mobile-logo {
    padding: 0 3.9rem;
    font-size: 1.9rem;
  }

  .classic-container {
    padding: calc(7rem + env(safe-area-inset-top, 0px)) 1rem
      calc(6.5rem + env(safe-area-inset-bottom, 0px));
  }
}

@media (min-width: 901px) {
  .classic-mobile-logo,
  .classic-mobile-menu {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .classic-main {
    animation: none;
    transform: none;
  }
}
</style>
