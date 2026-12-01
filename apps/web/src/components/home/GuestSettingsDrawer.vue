<script setup lang="ts">
/**
 * 访客设置抽屉：界面风格 / 壁纸 / 播放器 / 个性化
 *
 * 桌面端为右侧抽屉；手机端改为底部弹层（更容易用拇指点击、单列铺满）。
 */
import { onMounted, onUnmounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { prefs, type CoverType, type LoopMode } from "../../lib/prefs";
import { uiStyles } from "../../lib/uiStyle";

const { t } = useI18n();

const props = defineProps<{ show: boolean }>();
const emit = defineEmits<{ close: [] }>();

const coverTypes: { value: CoverType; key: string }[] = [
  { value: "0", key: "settings.coverDefault" },
  { value: "1", key: "settings.coverBing" },
  { value: "2", key: "settings.coverViews" },
  { value: "3", key: "settings.coverAnime" },
];

const loopModes: { value: LoopMode; key: string }[] = [
  { value: "all", key: "settings.loopAll" },
  { value: "one", key: "settings.loopOne" },
  { value: "none", key: "settings.loopNone" },
];

/* 打开时锁住背景滚动，避免手机上滑到抽屉后面 */
watch(
  () => props.show,
  (open) => {
    if (typeof document === "undefined") return;
    document.documentElement.style.overflow = open ? "hidden" : "";
  },
);

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && props.show) emit("close");
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  document.documentElement.style.overflow = "";
});
</script>

<template>
  <Transition name="drawer">
    <div v-if="show" class="drawer-backdrop" @click="emit('close')">
      <aside
        class="drawer"
        :class="{ solid: true }"
        role="dialog"
        aria-modal="true"
        :aria-label="t('settings.title')"
        @click.stop
      >
        <span class="grab" aria-hidden="true" />
        <header class="head">
          <span class="title">{{ t("settings.title") }}</span>
          <button type="button" class="close" :aria-label="t('settings.close')" @click="emit('close')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div class="body">
          <!-- 界面风格 -->
          <section class="group">
            <h3 class="group-title">{{ t("settings.uiStyle") }}</h3>
            <div class="style-grid" role="radiogroup" :aria-label="t('settings.uiStyle')">
              <button
                v-for="s in uiStyles"
                :key="s.id"
                type="button"
                role="radio"
                class="style-card"
                :class="{ active: prefs.uiStyle === s.id }"
                :aria-checked="prefs.uiStyle === s.id"
                @click="prefs.uiStyle = s.id"
              >
                <span class="style-swatch" :style="{ backgroundImage: s.swatch }" />
                <span class="style-text">
                  <span class="style-name">{{ t(s.labelKey) }}</span>
                  <span class="style-desc">{{ t(s.descKey) }}</span>
                </span>
                <span class="style-check">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
              </button>
            </div>
            <p class="style-tip">{{ t("settings.uiStyleTip") }}</p>
          </section>

          <!-- 壁纸 -->
          <section class="group">
            <h3 class="group-title">{{ t("settings.wallpaper") }}</h3>
            <div class="picks">
              <button
                v-for="ct in coverTypes"
                :key="ct.value"
                type="button"
                class="pick"
                :class="{ active: prefs.coverType === ct.value }"
                @click="prefs.coverType = ct.value"
              >
                <span class="pick-dot" />
                <span class="pick-label">{{ t(ct.key) }}</span>
              </button>
            </div>
          </section>

          <!-- 播放器 -->
          <section class="group">
            <h3 class="group-title">{{ t("settings.player") }}</h3>

            <div class="row">
              <span class="row-label">{{ t("settings.autoplay") }}</span>
              <button
                type="button"
                class="switch"
                :class="{ on: prefs.playerAutoplay }"
                :aria-pressed="prefs.playerAutoplay"
                @click="prefs.playerAutoplay = !prefs.playerAutoplay"
              >
                <span class="knob" />
              </button>
            </div>

            <div class="row">
              <span class="row-label">{{ t("settings.shuffle") }}</span>
              <button
                type="button"
                class="switch"
                :class="{ on: prefs.playerOrder === 'random' }"
                :aria-pressed="prefs.playerOrder === 'random'"
                @click="prefs.playerOrder = prefs.playerOrder === 'random' ? 'list' : 'random'"
              >
                <span class="knob" />
              </button>
            </div>

            <div class="row column">
              <span class="row-label">{{ t("settings.loopMode") }}</span>
              <div class="picks small">
                <button
                  v-for="lm in loopModes"
                  :key="lm.value"
                  type="button"
                  class="pick"
                  :class="{ active: prefs.playerLoop === lm.value }"
                  @click="prefs.playerLoop = lm.value"
                >
                  <span class="pick-dot" />
                  <span class="pick-label">{{ t(lm.key) }}</span>
                </button>
              </div>
            </div>
          </section>

          <!-- 个性化 -->
          <section class="group">
            <h3 class="group-title">{{ t("settings.custom") }}</h3>

            <div class="row">
              <span class="row-label">{{ t("settings.siteStart") }}</span>
              <button
                type="button"
                class="switch"
                :class="{ on: prefs.siteStartShow }"
                :aria-pressed="prefs.siteStartShow"
                @click="prefs.siteStartShow = !prefs.siteStartShow"
              >
                <span class="knob" />
              </button>
            </div>

            <div class="row">
              <span class="row-label">{{ t("settings.footerBlur") }}</span>
              <button
                type="button"
                class="switch"
                :class="{ on: prefs.footerBlur }"
                :aria-pressed="prefs.footerBlur"
                @click="prefs.footerBlur = !prefs.footerBlur"
              >
                <span class="knob" />
              </button>
            </div>
          </section>

          <p class="tip">{{ t("settings.otherTip") }}</p>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  justify-content: flex-end;
  background-color: color-mix(in oklab, var(--h-surface) 55%, transparent);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.drawer {
  display: flex;
  flex-direction: column;
  width: min(23rem, 100vw);
  height: 100%;
  border-left: 1px solid var(--h-border);
  background-color: color-mix(in oklab, var(--h-surface) 88%, transparent);
  backdrop-filter: blur(26px) saturate(160%);
  -webkit-backdrop-filter: blur(26px) saturate(160%);
  box-shadow: -30px 0 80px -40px rgba(0, 0, 0, 0.9);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.15rem 1.25rem;
  border-bottom: 1px solid var(--h-border);
}

.title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--h-text-1);
}

.close {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.6rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.close svg {
  width: 0.95rem;
  height: 0.95rem;
}

.close:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

.body {
  flex: 1;
  /* 没有 min-height:0 时 flex 子项不会收缩，手机底部弹层会溢出屏幕 */
  min-height: 0;
  overflow-y: auto;
  padding: 1.25rem;
}

.group + .group {
  margin-top: 1.5rem;
}

.group-title {
  margin: 0 0 0.75rem;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

/* ---------- 界面风格 ---------- */
.style-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.45rem;
}

.style-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  min-width: 0;
  padding: 0.55rem 0.7rem;
  border-radius: 0.85rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;
}

.style-card:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
  transform: translateY(-1px);
}

.style-card.active {
  color: var(--h-text-1);
  border-color: rgb(var(--h-cyan) / 0.55);
  background-color: rgb(var(--h-cyan) / 0.1);
}

.style-swatch {
  width: 2.1rem;
  height: 2.1rem;
  flex-shrink: 0;
  border-radius: 0.6rem;
  border: 1px solid var(--h-border-strong);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.style-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.style-name {
  font-size: 0.8rem;
  font-weight: 600;
}

.style-desc {
  font-size: 0.68rem;
  color: var(--h-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.style-check {
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1px solid var(--h-border-strong);
  color: transparent;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.style-check svg {
  width: 0.72rem;
  height: 0.72rem;
}

.style-card.active .style-check {
  color: var(--h-on-accent);
  border-color: transparent;
  background-image: linear-gradient(120deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
}

.style-tip {
  margin: 0.55rem 0 0;
  font-size: 0.68rem;
  line-height: 1.55;
  color: var(--h-text-3);
}

/* ---------- 选项 ---------- */
.picks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pick {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.pick-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  border: 1.5px solid var(--h-text-3);
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.pick:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

.pick.active {
  color: var(--h-text-1);
  border-color: rgb(var(--h-cyan) / 0.55);
  background-color: rgb(var(--h-cyan) / 0.12);
}

.pick.active .pick-dot {
  background-color: rgb(var(--h-cyan));
  border-color: rgb(var(--h-cyan));
  box-shadow: 0 0 10px rgb(var(--h-cyan) / 0.9);
}

/* ---------- 行 ---------- */
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0;
}

.row.column {
  flex-direction: column;
  align-items: stretch;
  gap: 0.5rem;
}

.row + .row {
  border-top: 1px solid var(--h-border);
}

.row-label {
  font-size: 0.82rem;
  color: var(--h-text-2);
}

.picks.small .pick {
  font-size: 0.72rem;
  padding: 0.34rem 0.7rem;
}

/* ---------- 开关 ---------- */
.switch {
  position: relative;
  width: 2.3rem;
  height: 1.25rem;
  flex-shrink: 0;
  border-radius: 999px;
  border: 1px solid var(--h-border-strong);
  background-color: var(--h-fill-1);
  cursor: pointer;
  transition: background-color 0.22s ease, border-color 0.22s ease;
}

.knob {
  position: absolute;
  top: 50%;
  left: 2px;
  width: 0.9rem;
  height: 0.9rem;
  transform: translateY(-50%);
  border-radius: 50%;
  background-color: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
  transition: transform 0.22s cubic-bezier(0.3, 0.7, 0.4, 1);
}

.switch.on {
  border-color: transparent;
  background-image: linear-gradient(120deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
}

.switch.on .knob {
  transform: translate(1.05rem, -50%);
}

.tip {
  margin: 1.5rem 0 0;
  font-size: 0.72rem;
  color: var(--h-text-3);
  line-height: 1.6;
}

/* ---------- 过渡 ---------- */
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.24s ease;
}

.drawer-enter-active .drawer,
.drawer-leave-active .drawer {
  transition: transform 0.3s cubic-bezier(0.22, 0.68, 0.32, 1);
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .drawer,
.drawer-leave-to .drawer {
  transform: translateX(3rem);
}

/* ---------- 手机端：底部弹层 ---------- */
.grab {
  display: none;
}

@media (max-width: 640px) {
  .drawer-backdrop {
    align-items: flex-end;
  }

  .drawer {
    width: 100%;
    height: auto;
    max-height: 90svh;
    border-left: 0;
    border-top: 1px solid var(--h-border);
    border-radius: 1.15rem 1.15rem 0 0;
    background-color: color-mix(in oklab, var(--h-surface) 94%, transparent);
    box-shadow: 0 -28px 80px -36px rgba(0, 0, 0, 0.95);
  }

  .grab {
    display: block;
    flex-shrink: 0;
    width: 2.6rem;
    height: 4px;
    margin: 0.55rem auto 0;
    border-radius: 999px;
    background-color: var(--h-border-strong);
  }

  .head {
    padding: 0.7rem 1.1rem 0.65rem;
    border-bottom: 0;
  }

  .title {
    font-size: 1rem;
  }

  .close {
    width: 2.5rem;
    height: 2.5rem;
  }

  .close svg {
    width: 1.1rem;
    height: 1.1rem;
  }

  .body {
    padding: 0.35rem 1.1rem calc(1.35rem + env(safe-area-inset-bottom, 0px));
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
  }

  .group + .group {
    margin-top: 1.25rem;
  }

  .group-title {
    font-size: 0.72rem;
    margin-bottom: 0.6rem;
  }

  .style-grid {
    gap: 0.55rem;
  }

  .style-card {
    min-height: 3.4rem;
    padding: 0.6rem 0.75rem;
  }

  .style-swatch {
    width: 2.3rem;
    height: 2.3rem;
  }

  .style-name {
    font-size: 0.86rem;
  }

  .style-desc {
    font-size: 0.72rem;
  }

  .style-tip {
    font-size: 0.72rem;
  }

  .picks {
    gap: 0.5rem;
  }

  .pick {
    min-height: 2.5rem;
    padding: 0.5rem 0.9rem;
    font-size: 0.8rem;
  }

  .row {
    padding: 0.7rem 0;
  }

  .row-label {
    font-size: 0.88rem;
  }

  /* 开关本体偏小，用透明外扩增加可点区域 */
  .switch {
    width: 2.75rem;
    height: 1.5rem;
    position: relative;
  }

  .switch::before {
    content: "";
    position: absolute;
    inset: -0.55rem -0.35rem;
  }

  .knob {
    width: 1.1rem;
    height: 1.1rem;
  }

  .switch.on .knob {
    transform: translate(1.25rem, -50%);
  }

  .tip {
    margin-top: 1.2rem;
    font-size: 0.74rem;
  }

  /* 底部弹层从下方滑入，而不是桌面端的右侧 */
  .drawer-enter-from .drawer,
  .drawer-leave-to .drawer {
    transform: translateY(100%);
  }
}
</style>
