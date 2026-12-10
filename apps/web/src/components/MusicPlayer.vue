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
/** 供移动端浮标显示播放状态 */
const isPlaying = ref(false);
let player: APlayer | null = null;

function buildAudio() {
  return tracks.map((track) => ({
    name: track.name,
    artist: track.artist,
    url: track.url,
    cover: track.cover,
  }));
}

/** APlayer 的图标是 svg/span，补上键盘可用性与读屏标签。 */
function enhanceControl(selector: string, label: string, isButton: boolean) {
  const el = container.value?.querySelector<HTMLElement>(selector);
  if (!el) return;
  el.setAttribute("aria-label", label);
  el.setAttribute("title", label);
  if (isButton) return;
  el.setAttribute("role", "button");
  el.setAttribute("tabindex", "0");
  el.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    el.click();
  });
}

/** 把播放器自带的循环/顺序按钮与访客偏好双向同步。 */
function bindPreferenceControls() {
  const root = container.value;
  const current = player;
  if (!root || !current) return;
  const order = root.querySelector<HTMLElement>(".aplayer-icon-order");
  const loop = root.querySelector<HTMLElement>(".aplayer-icon-loop");
  order?.addEventListener("click", () => {
    prefs.playerOrder = current.options.order;
  });
  loop?.addEventListener("click", () => {
    prefs.playerLoop = current.options.loop;
  });
}

function labelControls() {
  enhanceControl(".aplayer-icon-play", t("music.playPause"), false);
  enhanceControl(".aplayer-icon-back", t("music.previous"), false);
  enhanceControl(".aplayer-icon-forward", t("music.next"), false);
  enhanceControl(".aplayer-icon-volume-down", t("music.volume"), true);
  enhanceControl(".aplayer-icon-order", t("music.shuffle"), true);
  enhanceControl(".aplayer-icon-loop", t("music.loop"), true);
  enhanceControl(".aplayer-icon-menu", t("music.playlist"), true);
}

function init() {
  if (!container.value) return;
  player?.destroy();
  player = null;
  isPlaying.value = false;
  if (!settings.musicEnabled || !tracks.length) return;
  player = new APlayer({
    container: container.value,
    audio: buildAudio(),
    autoplay: settings.musicAutoplay || prefs.playerAutoplay,
    volume: settings.musicVolume,
    loop: prefs.playerLoop,
    order: prefs.playerOrder,
    theme: "#ffffff",
    listFolded: true,
    listMaxHeight: "10rem",
    preload: "none",
  });
  /* APlayer 会读取自己缓存的音量，这里用站点配置覆盖，保证后台设置生效 */
  player.volume(settings.musicVolume);
  labelControls();
  bindPreferenceControls();
  player.on("play", () => { isPlaying.value = true; });
  player.on("pause", () => { isPlaying.value = false; });
  player.on("ended", () => { isPlaying.value = false; });
}

onMounted(init);

onUnmounted(() => {
  player?.destroy();
  player = null;
});

/* 曲目内容变化时重建；仅排序/命名变化也重建，保证列表与后台一致 */
watch(
  () => tracks.map((track) => `${track.id}:${track.name}:${track.artist}:${track.url}`).join("|"),
  () => init(),
);

/* 后台开关播放器时即时生效 */
watch(() => settings.musicEnabled, () => init());

/* 音量直接改运行时状态，不打断当前播放 */
watch(() => settings.musicVolume, (volume) => player?.volume(volume));

/* 播放偏好通过播放器按钮更新自身状态，不重建实例、不重置进度。
   界面设置里改偏好时，点一下对应按钮即可让 APlayer 的图标同步。 */
watch(() => prefs.playerOrder, (order) => {
  const root = container.value;
  if (!player || !root || player.options.order === order) return;
  root.querySelector<HTMLElement>(".aplayer-icon-order")?.click();
});
watch(() => prefs.playerLoop, (loop) => {
  const root = container.value;
  if (!player || !root || player.options.loop === loop) return;
  root.querySelector<HTMLElement>(".aplayer-icon-loop")?.click();
});

defineExpose({
  playToggle: () => player?.toggle(),
  toggleList: () => container.value?.querySelector<HTMLElement>(".aplayer-icon-menu")?.click(),
});
</script>

<template>
  <!-- Floating dock, bottom-left; stays out of the page flow so the
       APlayer always gets enough horizontal room. 手机端默认收起为右下角按钮。 -->
  <button
    v-if="settings.musicEnabled && tracks.length"
    type="button"
    class="music-fab"
    :class="{ 'is-hidden': dockOpen, 'is-playing': isPlaying }"
    :aria-label="t('hitokoto.openMusic')"
    :aria-expanded="dockOpen"
    @click="dockOpen = true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </svg>
    <span v-if="isPlaying" class="music-fab-wave" aria-hidden="true"><i /><i /><i /></span>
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
   root must be styled directly (a `:deep()` descendant chain never matches).
   所有颜色都取自 `--h-*` 皮肤变量，五种风格 + 明暗主题共用这一份样式。 */
.aplayer-host.aplayer {
  --player-accent: rgb(var(--h-cyan));
  margin: 0;
  border-radius: var(--h-radius-sm, 0.7rem);
  background-color: transparent;
  background-image: none;
  box-shadow: none;
  color: var(--h-text-1);
  font-family: var(--font-sans);
}

.aplayer-host :deep(.aplayer-body) {
  background-color: transparent;
}

.aplayer-host :deep(.aplayer-info) {
  height: auto;
  min-height: 0;
  margin-left: 0;
  padding: 9px 11px 8px;
  border: 1px solid var(--h-border) !important;
  border-bottom-color: transparent !important;
  border-radius: calc(var(--h-radius-sm, 0.7rem) - 2px);
  background-color: var(--h-fill-1);
}

/* 隐藏专辑封面，保留紧凑的纯文字信息栏 */
.aplayer-host :deep(.aplayer-pic) {
  display: none;
}

.aplayer-host :deep(.aplayer-info .aplayer-music) {
  height: auto;
  flex-grow: initial;
  margin: 0 0 5px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.aplayer-host :deep(.aplayer-info .aplayer-music .aplayer-title) {
  color: var(--h-text-1);
  font-size: 13px;
  font-weight: 600;
  margin-right: 6px;
}

.aplayer-host :deep(.aplayer-info .aplayer-music .aplayer-author) {
  color: var(--h-text-2);
  font-size: 11px;
}

/* 控件：默认 APlayer 隐藏了播放/切歌按钮，这里恢复并重新排版成两行 */
.aplayer-host :deep(.aplayer-info .aplayer-controller) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 3px;
}

.aplayer-host :deep(.aplayer-bar-wrap) {
  flex: 1 0 100%;
  height: 4px;
  margin: 0 0 2px;
  padding: 4px 0;
}

.aplayer-host :deep(.aplayer-bar) {
  height: 3px;
  border-radius: 999px;
  background: var(--h-border-strong, var(--h-border));
}

.aplayer-host :deep(.aplayer-loaded) {
  background: var(--h-text-3);
  opacity: 0.35;
}

.aplayer-host :deep(.aplayer-played) {
  background: var(--player-accent) !important;
  border-radius: inherit;
}

.aplayer-host :deep(.aplayer-thumb) {
  margin-top: -4px;
  margin-right: -7px;
  background: var(--player-accent);
}

.aplayer-host :deep(.aplayer-time) {
  position: static;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 2px;
  height: 22px;
  padding: 0;
  color: var(--h-text-2);
}

.aplayer-host :deep(.aplayer-time-inner) {
  margin-right: auto;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.aplayer-host :deep(.aplayer-time .aplayer-icon) {
  display: inline-flex;
  flex: 0 0 20px;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 22px;
  margin: 0;
  padding: 0;
  opacity: 0.82;
  color: var(--h-text-2);
  transition: opacity 0.16s ease, color 0.16s ease;
}

.aplayer-host :deep(.aplayer-time .aplayer-icon:hover),
.aplayer-host :deep(.aplayer-time .aplayer-icon:focus-visible) {
  opacity: 1;
  color: var(--h-text-1);
  outline: none;
}

.aplayer-host :deep(.aplayer-icon svg) {
  width: 13px;
  height: 13px;
}

/* APlayer 默认用 fill:#fff，必须逐层覆盖才能跟随皮肤文字色 */
.aplayer-host :deep(.aplayer-icon path) {
  fill: currentColor !important;
}

.aplayer-host :deep(.aplayer-icon.aplayer-icon-play) {
  flex-basis: 24px;
  width: 24px;
  color: var(--player-accent);
  opacity: 1;
}

.aplayer-host :deep(.aplayer-icon.aplayer-icon-play svg) {
  width: 15px;
  height: 15px;
}

/* 没有歌词资源，隐藏歌词按钮，避免点了没反应 */
.aplayer-host :deep(.aplayer-icon-lrc) {
  display: none !important;
}

.aplayer-host :deep(.aplayer-volume-wrap) {
  margin: 0 1px;
}

.aplayer-host :deep(.aplayer-volume-bar) {
  background: var(--h-border-strong, var(--h-border));
}

.aplayer-host :deep(.aplayer-volume) {
  background: var(--player-accent) !important;
}

.aplayer-host :deep(.aplayer-notice) {
  color: var(--h-text-1);
  background-color: rgb(var(--h-cyan) / 0.18);
}

/* 若后台将来补充歌词，仍按皮肤配色显示；当前无歌词时 APlayer 自身会隐藏整块 */
.aplayer-host :deep(.aplayer-lrc) {
  text-align: left;
  margin: 4px 0 4px 6px;
  height: 36px;
  mask: linear-gradient(#fff 15%, #fff 85%, transparent);
  -webkit-mask: linear-gradient(#fff 15%, #fff 85%, transparent);
}

.aplayer-host :deep(.aplayer-lrc::before),
.aplayer-host :deep(.aplayer-lrc::after) {
  display: none;
}

.aplayer-host :deep(.aplayer-lrc p) {
  color: var(--h-text-2);
}

.aplayer-host :deep(.aplayer-lrc-current) {
  font-size: 0.85rem;
  margin-bottom: 2px !important;
}

/* 播放列表 */
.aplayer-host :deep(.aplayer-list) {
  margin-top: -1px;
  padding-top: 4px;
  border: 1px solid var(--h-border);
  border-top-color: transparent;
  border-radius: 0 0 calc(var(--h-radius-sm, 0.7rem) - 2px) calc(var(--h-radius-sm, 0.7rem) - 2px);
  background-color: var(--h-fill-1);
}

.aplayer-host :deep(.aplayer-list ol) {
  padding: 0 4px;
}

.aplayer-host :deep(.aplayer-list ol)::-webkit-scrollbar-track {
  background-color: transparent;
}

.aplayer-host :deep(.aplayer-list ol)::-webkit-scrollbar-thumb {
  background-color: var(--h-border-strong, var(--h-border));
}

.aplayer-host :deep(.aplayer-list ol li) {
  height: 30px;
  line-height: 30px;
  padding: 0 10px 0 14px;
  border-color: transparent;
  color: var(--h-text-2);
  font-size: 12px;
}

.aplayer-host :deep(.aplayer-list ol li.aplayer-list-light) {
  background: var(--h-fill-2);
  border-radius: 6px;
}

.aplayer-host :deep(.aplayer-list ol li:hover) {
  background: var(--h-fill-2) !important;
  border-radius: 6px !important;
}

.aplayer-host :deep(.aplayer-list-cur) {
  background: var(--player-accent) !important;
}

.aplayer-host :deep(.aplayer-list ol li .aplayer-list-index),
.aplayer-host :deep(.aplayer-list ol li .aplayer-list-author) {
  color: var(--h-text-3);
}

/* 移动端浮标：播放中显示三根伴奏条，收起状态也能看出是否在放 */
.music-fab-wave {
  position: absolute;
  right: 0.38rem;
  bottom: 0.42rem;
  display: flex;
  align-items: flex-end;
  gap: 1px;
  height: 9px;
}

.music-fab-wave i {
  width: 2px;
  height: 4px;
  border-radius: 1px;
  background: var(--player-accent, rgb(var(--h-cyan)));
  animation: music-fab-beat 0.9s ease-in-out infinite alternate;
}

.music-fab-wave i:nth-child(2) {
  height: 8px;
  animation-delay: -0.3s;
}

.music-fab-wave i:nth-child(3) {
  height: 6px;
  animation-delay: -0.6s;
}

@keyframes music-fab-beat {
  from { transform: scaleY(0.45); }
  to { transform: scaleY(1); }
}

@media (max-width: 640px) {
  /* 给右上角关闭按钮留位置，长歌名不会被盖住 */
  .aplayer-host :deep(.aplayer-info .aplayer-music) {
    padding-right: 2rem;
  }
}
</style>
