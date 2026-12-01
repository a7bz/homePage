<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import APlayer from "aplayer";
import "aplayer/dist/APlayer.min.css";
import { settings, tracks } from "../lib/settings";
import { prefs } from "../lib/prefs";

const { t } = useI18n();

const container = ref<HTMLElement | null>(null);
/** 移动端播放器浮层是否展开（桌面端始终展示，不受此状态影响） */
const dockOpen = ref(false);
let player: APlayer | null = null;

function buildAudio() {
  return tracks.map((t) => ({
    name: t.name,
    artist: t.artist,
    url: t.url,
    cover: t.cover,
  }));
}

function init() {
  if (!container.value) return;
  player?.destroy();
  player = null;
  if (!settings.musicEnabled || !tracks.length) return;
  player = new APlayer({
    container: container.value,
    audio: buildAudio(),
    autoplay: settings.musicAutoplay || prefs.playerAutoplay,
    volume: settings.musicVolume,
    loop: prefs.playerLoop,
    order: prefs.playerOrder === "random" ? "random" : "list",
    theme: "#efefef",
    listFolded: true,
    preload: "none",
  });
}

onMounted(init);

function onKeydown(e: KeyboardEvent) {
  if (e.code === "Space" && !(e.target as HTMLElement)?.closest("input, textarea, select, [contenteditable]")) {
    e.preventDefault();
    (player as unknown as { toggle?: () => void })?.toggle?.();
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  player?.destroy();
  player = null;
});

watch(
  () => tracks.map((t) => `${t.id}:${t.name}:${t.url}`).join("|"),
  () => init(),
);

/* 播放偏好变化时重建播放器 */
watch(
  () => `${prefs.playerLoop}:${prefs.playerOrder}:${prefs.playerAutoplay}`,
  () => init(),
);

defineExpose({
  playToggle: () => (player as unknown as { toggle?: () => void })?.toggle?.(),
  toggleList: () => (player as unknown as { toggleList?: () => void })?.toggleList?.(),
});
</script>

<template>
  <!-- Floating dock, bottom-left; stays out of the page flow so the
       APlayer always gets enough horizontal room. 手机端默认收起为右下角按钮。 -->
  <button
    v-if="settings.musicEnabled && tracks.length"
    type="button"
    class="music-fab"
    :class="{ 'is-hidden': dockOpen }"
    :aria-label="t('hitokoto.openMusic')"
    :aria-expanded="dockOpen"
    @click="dockOpen = true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </svg>
  </button>

  <div
    v-if="settings.musicEnabled && tracks.length"
    class="music-dock h-panel"
    :class="{ 'is-open': dockOpen }"
  >
    <button
      type="button"
      class="music-dock-close"
      :aria-label="t('settings.close')"
      @click="dockOpen = false"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
    <div ref="container" class="aplayer-host w-full" />
  </div>
</template>

<style scoped>
/* APlayer appends `.aplayer` to the SAME element as `.aplayer-host`, so the
   root must be styled directly (a `:deep()` descendant chain never matches). */
.aplayer-host.aplayer {
  margin: 0;
  border-radius: 0.7rem;
  background-color: transparent;
  background-image: none;
  box-shadow: none;
  color: var(--h-text-1);
  font-family: var(--font-sans);
}

/* 信息栏：半透明白底（同参考项目 #ffffff40） */
.aplayer-host :deep(.aplayer-body) {
  background-color: transparent;
}

.aplayer-host :deep(.aplayer-info) {
  margin-left: 0;
  background-color: var(--h-fill-1);
  border-color: transparent !important;
}

/* 隐藏专辑封面（同参考项目） */
.aplayer-host :deep(.aplayer-pic) {
  display: none;
}

.aplayer-host :deep(.aplayer-info .aplayer-music) {
  flex-grow: initial;
  margin-bottom: 2px;
  overflow: initial;
}

.aplayer-host :deep(.aplayer-info .aplayer-music .aplayer-title) {
  color: var(--h-text-1);
  font-size: 16px;
  margin-right: 6px;
}

.aplayer-host :deep(.aplayer-info .aplayer-music .aplayer-author) {
  color: var(--h-text-2);
}

.aplayer-host :deep(.aplayer-info .aplayer-controller) {
  display: none;
}

/* 歌词区：左对齐 + 上下渐隐遮罩（同参考项目） */
.aplayer-host :deep(.aplayer-lrc) {
  text-align: left;
  margin: 7px 0 6px 6px;
  height: 44px;
  mask: linear-gradient(
    #fff 15%,
    #fff 85%,
    hsla(0deg, 0%, 100%, 0.6) 90%,
    hsla(0deg, 0%, 100%, 0)
  );
  -webkit-mask: linear-gradient(
    #fff 15%,
    #fff 85%,
    hsla(0deg, 0%, 100%, 0.6) 90%,
    hsla(0deg, 0%, 100%, 0)
  );
}

.aplayer-host :deep(.aplayer-lrc::before),
.aplayer-host :deep(.aplayer-lrc::after) {
  display: none;
}

.aplayer-host :deep(.aplayer-lrc p) {
  color: var(--h-text-2);
}

.aplayer-host :deep(.aplayer-lrc-current) {
  font-size: 0.95rem;
  margin-bottom: 4px !important;
}

/* 播放列表 */
.aplayer-host :deep(.aplayer-list) {
  margin-top: 6px;
  background-color: transparent;
}

.aplayer-host :deep(.aplayer-list ol)::-webkit-scrollbar-track {
  background-color: transparent;
}

.aplayer-host :deep(.aplayer-list ol li) {
  color: var(--h-text-2);
  border-color: transparent;
}

.aplayer-host :deep(.aplayer-list ol li.aplayer-list-light) {
  background: var(--h-fill-2);
  border-radius: 6px;
}

.aplayer-host :deep(.aplayer-list ol li:hover) {
  background: var(--h-fill-1) !important;
  border-radius: 6px !important;
}

.aplayer-host :deep(.aplayer-list ol li .aplayer-list-index),
.aplayer-host :deep(.aplayer-list ol li .aplayer-list-author) {
  color: var(--h-text-3);
}
</style>
