<script setup lang="ts">
/**
 * 展示页（Neon Deck / 皮肤共用布局）
 *
 * `data-ui` 决定具体皮肤（neon / minimal / terminal / sunset），
 * 布局与交互保持一致，只替换 `--h-*` 设计 token 与少量结构样式。
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { settings } from "../lib/settings";
import { useSiteData } from "../composables/useSiteData";
import { useReveal } from "../composables/useReveal";
import { helloInit, checkDays } from "../lib/greeting";
import cursorInit from "../lib/cursor";
import NeonBackdrop from "../components/home/NeonBackdrop.vue";
import HomeNav from "../components/home/HomeNav.vue";
import HeroSection from "../components/home/HeroSection.vue";
import StatusStrip from "../components/home/StatusStrip.vue";
import ProjectsBoard from "../components/home/ProjectsBoard.vue";
import DataErrorNotice from "../components/home/DataErrorNotice.vue";
import TimeCapsulePanel from "../components/home/TimeCapsulePanel.vue";
import QuoteCard from "../components/home/QuoteCard.vue";
import GithubCard from "../components/home/GithubCard.vue";
import AboutSection from "../components/home/AboutSection.vue";
import HomeFooter from "../components/home/HomeFooter.vue";
import GuestSettingsDrawer from "../components/home/GuestSettingsDrawer.vue";
import MusicPlayer from "../components/MusicPlayer.vue";

const { t } = useI18n();

const {
  projects: projectList,
  categories: categoryList,
  socials,
  grouped,
  error: sitesError,
  refetch: refetchSites,
} = useSiteData();

const settingsOpen = ref(false);

useReveal();

let destroyCursor: (() => void) | null = null;

onMounted(() => {
  destroyCursor = cursorInit();
  setTimeout(() => helloInit(t), 1400);
  checkDays();
});

onUnmounted(() => destroyCursor?.());

/** 播放器实例（一言卡片「打开播放器」用） */
const playerRef = ref<{ toggleList?: () => void } | null>(null);
function openPlayer() {
  playerRef.value?.toggleList?.();
}

/** 点击头像 → 滚动到内嵌的 GitHub 贡献图 */
function scrollToGithub() {
  document.getElementById("github")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

const showGithub = computed(() => Boolean(settings.githubUsername.trim()));
</script>

<template>
  <NeonBackdrop />
  <HomeNav @settings="settingsOpen = true" />

  <main id="top" class="stage">
    <div class="stage-inner">
      <HeroSection @avatar-click="scrollToGithub" @settings="settingsOpen = true" />
      <StatusStrip />

      <div id="projects" class="block">
        <DataErrorNotice v-if="sitesError && !grouped.length" :retry="refetchSites" />
        <ProjectsBoard v-else :groups="grouped" />
      </div>

      <div class="split">
        <TimeCapsulePanel />
        <QuoteCard @open-player="openPlayer" />
      </div>

      <div v-if="showGithub" id="github" class="block">
        <GithubCard :username="settings.githubUsername" />
      </div>

      <AboutSection
        :projects="projectList"
        :categories="categoryList"
        :social-count="(socials ?? []).length"
      />
    </div>
  </main>

  <HomeFooter />

  <MusicPlayer ref="playerRef" />
  <GuestSettingsDrawer :show="settingsOpen" @close="settingsOpen = false" />
</template>

<style scoped>
.stage {
  position: relative;
  z-index: 1;
  padding: 6.5rem 1.25rem 4rem;
}

.stage-inner {
  width: min(72rem, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3.25rem;
}

.block {
  scroll-margin-top: 5.5rem;
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

@media (max-width: 960px) {
  .stage {
    padding: 5.25rem 1rem calc(3rem + env(safe-area-inset-bottom, 0px));
  }

  .stage-inner {
    gap: 2.25rem;
  }

  .split {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  .stage {
    padding-right: 0.85rem;
    padding-left: 0.85rem;
  }

  .stage-inner {
    gap: 1.9rem;
  }
}
</style>
