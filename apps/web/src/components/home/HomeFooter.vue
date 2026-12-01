<script setup lang="ts">
/**
 * 页脚：品牌 + 备案信息 + 快捷入口
 */
import { useI18n } from "vue-i18n";
import { settings } from "../../lib/settings";
import { prefs } from "../../lib/prefs";

const { t } = useI18n();

const year = new Date().getFullYear();
</script>

<template>
  <footer id="footer" class="footer" :class="{ 'footer-blur': prefs.footerBlur }">
    <div class="footer-inner">
      <div class="top">
        <span class="brand h-display">{{ settings.siteName || "Portfolio" }}</span>
        <span class="divider" />
        <span class="copyright">© {{ year }} {{ settings.author || "—" }}</span>
      </div>

      <div class="bottom">
        <span v-if="settings.footerText" class="item">{{ settings.footerText }}</span>
        <a
          v-if="settings.icp"
          class="item link"
          :href="settings.icpUrl || 'https://beian.miit.gov.cn/'"
          target="_blank"
          rel="noopener nofollow"
        >
          {{ settings.icp }}
        </a>
        <a
          v-if="settings.police"
          class="item link"
          :href="settings.policeUrl || '#'"
          target="_blank"
          rel="noopener nofollow"
        >
          {{ settings.police }}
        </a>
        <span class="item muted">{{ t("footer.built") }}</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  width: 100%;
  padding: 1.35rem 1.25rem calc(1.35rem + env(safe-area-inset-bottom, 0px));
  transition: background-color 0.3s ease, backdrop-filter 0.3s ease;
}

.footer.footer-blur {
  background: color-mix(in oklab, var(--h-surface) 45%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.footer-inner {
  width: min(72rem, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  text-align: center;
}

.top {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
  justify-content: center;
}

.brand {
  font-size: 0.95rem;
  font-weight: 700;
}

.divider {
  width: 1px;
  height: 0.9rem;
  background: var(--h-border);
}

.copyright {
  font-size: 0.78rem;
  color: var(--h-text-3);
}

.bottom {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.item {
  white-space: nowrap;
}

.link {
  color: var(--h-text-2);
  text-decoration: none;
  transition: color 0.2s ease;
}

.link:hover {
  color: rgb(var(--h-cyan));
}

.muted {
  opacity: 0.65;
}

@media (max-width: 640px) {
  .copyright {
    font-size: 0.72rem;
  }

  .bottom {
    font-size: 0.7rem;
    gap: 0.4rem 0.55rem;
  }
}

/* 手机端：备案号/页脚文案可能很长，允许换行而不是撑出横向滚动 */
@media (max-width: 560px) {
  .item {
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: center;
    line-height: 1.5;
  }

  .top {
    gap: 0.45rem;
  }
}
</style>
