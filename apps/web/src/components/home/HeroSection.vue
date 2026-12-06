<script setup lang="ts">
/**
 * Hero：头像 + 站名 + 打字机 + 社交入口 + 状态条
 */
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { SocialLink } from "@homepage/shared";
import { settings } from "../../lib/settings";
import { useSiteData } from "../../composables/useSiteData";
import { useTyping } from "../../composables/useTyping";
import { useTilt } from "../../composables/useTilt";
import { typingPhrases } from "../../lib/settings";
import AppIcon from "../AppIcon.vue";
import AvatarMark from "../AvatarMark.vue";

const emit = defineEmits<{ avatarClick: []; settings: [] }>();

const { t } = useI18n();

const { socials } = useSiteData();

const { text: typed } = useTyping(typingPhrases);

const card = ref<HTMLElement | null>(null);
useTilt(card, { max: 6, lift: 18 });

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return t("hello.dawn");
  if (hour < 9) return t("hello.morning");
  if (hour < 12) return t("hello.forenoon");
  if (hour < 14) return t("hello.noon");
  if (hour < 17) return t("hello.afternoon");
  if (hour < 19) return t("hello.dusk");
  if (hour < 22) return t("hello.evening");
  return t("hello.night");
});

const hasGithub = computed(() => Boolean(settings.githubUsername.trim()));

function tipFor(link: SocialLink): string {
  const key = `social.tip.${link.icon}`;
  const translated = t(key);
  return translated === key ? t("social.defaultTip") : translated;
}
</script>

<template>
  <section class="hero" data-reveal>
    <div ref="card" class="hero-card h-panel h-tilt">
      <div class="h-tilt-inner">
        <span class="h-glare" />

        <!-- 顶部装饰条 -->
        <div class="top-strip">
          <span class="strip-dot" />
          <span class="strip-text h-mono">portfolio://{{ settings.siteName || "home" }}</span>
          <span class="strip-line" />
        </div>

        <div class="hero-body">
          <!-- 头像 -->
          <div class="avatar-col">
            <button
              type="button"
              class="avatar-btn"
              :class="{ interactive: hasGithub }"
              :aria-label="hasGithub ? t('github.open') : settings.author"
              @click="hasGithub && emit('avatarClick')"
            >
              <span class="avatar-ring" />
              <span class="avatar-ring ring-2" />
              <AvatarMark
                :src="settings.avatar"
                :name="settings.author"
                :size="132"
                class="avatar-img"
              />
              <span v-if="hasGithub" class="avatar-badge">
                <AppIcon name="github" />
              </span>
            </button>
          </div>

          <!-- 文字区 -->
          <div class="text-col">
            <span class="h-kicker">
              <span class="live-dot" />
              {{ greeting }}
            </span>

            <h1 class="h-display site-name">{{ settings.siteName || "Portfolio" }}</h1>

            <p class="author">
              <span class="at">@</span>{{ settings.author || "developer" }}
              <span class="sep">·</span>
              <span class="desc">{{ settings.description || t("message.welcome") }}</span>
            </p>

            <p class="typing">
              <span class="prompt">$</span>
              <span class="typed">{{ typed }}</span><span class="caret" />
            </p>

            <!-- 社交入口 -->
            <div class="socials">
              <a
                v-for="item in socials ?? []"
                :key="item.id"
                :href="item.url"
                target="_blank"
                rel="noopener"
                class="social"
                :aria-label="item.label"
                :title="tipFor(item)"
              >
                <AppIcon :name="item.icon" class="social-icon" />
              </a>
              <button
                type="button"
                class="social social-btn"
                :aria-label="t('settings.title')"
                :title="t('settings.title')"
                @click="emit('settings')"
              >
                <AppIcon name="settings" class="social-icon" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: flex;
  justify-content: center;
}

/* 头像外圈光环会向外扩约 20px；左侧多留一些内边距，
   否则光环会被 .h-panel 的 overflow: hidden 裁掉，看起来「贴边」 */
.hero-card {
  width: min(46rem, 100%);
  padding: 1.5rem 1.85rem 1.7rem 2.6rem;
}

.top-strip {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1.35rem;
  font-size: 0.7rem;
  color: var(--h-text-3);
}

.strip-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: rgb(var(--h-lime));
  animation: h-pulse 2.4s ease-out infinite;
}

.strip-text {
  letter-spacing: 0.06em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.strip-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--h-border), transparent);
}

.hero-body {
  display: flex;
  align-items: center;
  gap: 1.75rem;
}

/* ---------- 头像 ---------- */
.avatar-col {
  flex-shrink: 0;
}

.avatar-btn {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: default;
}

.avatar-btn.interactive {
  cursor: pointer;
}

.avatar-img {
  position: relative;
  z-index: 2;
}

.avatar-ring {
  position: absolute;
  inset: -10px;
  border-radius: 50%;
  border: 1px solid rgb(var(--h-cyan) / 0.5);
  animation: h-spin 14s linear infinite;
  border-top-color: transparent;
  border-right-color: rgb(var(--h-violet) / 0.75);
}

.avatar-ring.ring-2 {
  inset: -20px;
  border-color: rgb(var(--h-violet) / 0.32);
  border-bottom-color: transparent;
  border-left-color: rgb(var(--h-cyan) / 0.6);
  animation-duration: 22s;
  animation-direction: reverse;
}

.avatar-badge {
  position: absolute;
  right: -2px;
  bottom: 2px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: 1px solid var(--h-border-strong);
  background: var(--h-badge-bg);
  color: rgb(var(--h-cyan));
  box-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.8);
  transition: transform 0.25s cubic-bezier(0.22, 0.68, 0.32, 1);
}

.avatar-badge svg {
  width: 1rem;
  height: 1rem;
}

.avatar-btn.interactive:hover .avatar-badge {
  transform: scale(1.15) rotate(-8deg);
}

.avatar-btn.interactive:hover .avatar-img {
  transform: scale(1.05);
}

.avatar-img {
  transition: transform 0.3s cubic-bezier(0.22, 0.68, 0.32, 1);
}

/* ---------- 文字 ---------- */
.text-col {
  flex: 1;
  min-width: 0;
}

.site-name {
  margin: 0.55rem 0 0;
  font-size: clamp(2.1rem, 5.2vw, 3.35rem);
  word-break: break-word;
}

.author {
  margin: 0.55rem 0 0;
  font-size: 0.9rem;
  color: var(--h-text-2);
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.author .at {
  color: rgb(var(--h-cyan));
  font-family: var(--font-mono);
  margin-right: 0.1rem;
}

.author .sep {
  color: var(--h-text-3);
}

.author .desc {
  min-width: 0;
}

.typing {
  margin: 0.85rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.86rem;
  color: var(--h-text-2);
  min-height: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.typing .prompt {
  color: rgb(var(--h-lime));
  font-weight: 700;
}

.typing .typed {
  color: var(--h-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.caret {
  width: 8px;
  height: 1.05em;
  border-radius: 1px;
  background: rgb(var(--h-cyan));
  box-shadow: 0 0 12px rgb(var(--h-cyan) / 0.9);
  animation: h-blink 1s step-end infinite;
  flex-shrink: 0;
}

/* ---------- 社交 ---------- */
.socials {
  margin-top: 1.15rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.social {
  display: grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 0.85rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.25s cubic-bezier(0.22, 0.68, 0.32, 1),
    color 0.25s ease,
    border-color 0.25s ease,
    background-color 0.25s ease,
    box-shadow 0.25s ease;
}

.social-icon {
  width: 1.15rem;
  height: 1.15rem;
}

.social:hover {
  transform: translateY(-3px);
  color: var(--h-text-1);
  border-color: rgb(var(--h-cyan) / 0.55);
  background-color: rgb(var(--h-cyan) / 0.12);
  box-shadow: 0 10px 26px -12px rgb(var(--h-cyan) / 0.7);
}

.social:active {
  transform: translateY(-1px) scale(0.96);
}

.social-btn {
  font-family: inherit;
}

/* ---------- 响应式 ---------- */
@media (max-width: 720px) {
  .hero-card {
    padding: 1.15rem 1.15rem 1.3rem;
  }

  .hero-body {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.25rem;
  }

  .avatar-col {
    align-self: center;
  }

  .site-name {
    font-size: clamp(1.85rem, 8.5vw, 2.5rem);
  }

  .socials {
    gap: 0.42rem;
  }

  .social {
    width: 2.25rem;
    height: 2.25rem;
  }
}

/* 触屏上社交入口保持 44px 命中区，且不保留 hover 抬升 */
@media (pointer: coarse) {
  .social {
    width: 2.75rem;
    height: 2.75rem;
  }

  .social:hover {
    transform: none;
  }
}

/* 窄屏下打字短语允许换行，避免被省略号截断 */
@media (max-width: 560px) {
  .typing {
    flex-wrap: wrap;
    align-items: baseline;
  }

  .typing .typed {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    overflow-wrap: anywhere;
    line-height: 1.55;
  }
}
</style>
