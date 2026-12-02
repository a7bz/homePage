<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { settings } from "../lib/settings";
import { prefs } from "../lib/prefs";

const { t } = useI18n();
</script>

<template>
  <footer id="footer" :class="{ 'footer-blur': prefs.footerBlur }">
    <div class="power">
      <span>
        &copy;
        <a href="/">{{ settings.siteName }}</a>
      </span>
      <span v-if="settings.footerText" class="sep">&amp;</span>
      <span v-if="settings.footerText">{{ settings.footerText }}</span>
      <span v-if="settings.icp" class="sep">&amp;</span>
      <a
        v-if="settings.icp"
        :href="settings.icpUrl || 'https://beian.miit.gov.cn/'"
        target="_blank"
        rel="noopener nofollow"
      >
        {{ settings.icp }}
      </a>
      <span v-if="settings.police" class="sep">&amp;</span>
      <a
        v-if="settings.police"
        :href="settings.policeUrl || '#'"
        target="_blank"
        rel="noopener nofollow"
      >
        {{ settings.police }}
      </a>
      <span class="sep built-sep">&amp;</span>
      <span class="muted">{{ t("footer.built") }}</span>
    </div>
  </footer>
</template>

<style scoped>
#footer {
  width: 100%;
  height: 46px;
  line-height: 46px;
  text-align: center;
  font-size: 0.85rem;
  word-break: keep-all;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.78);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.7), 0 0 2px rgba(0, 0, 0, 0.5);
  animation: fade 0.3s;

  .power {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    max-width: 100%;
    overflow: hidden;
    padding: 0 0.75rem;
  }

  a {
    color: rgba(255, 255, 255, 0.9);
    text-decoration: none;
    transition: color 0.3s;

    &:hover {
      color: rgb(147, 178, 255);
      text-decoration: underline;
    }
  }

  .sep {
    opacity: 0.5;
  }

  .muted {
    opacity: 0.6;
  }

  &.footer-blur {
    background: rgb(0 0 0 / 25%);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    font-size: 0.9rem;
  }

  @media (max-width: 720px) {
    font-size: 0.78rem;

    .built-sep,
    .muted {
      display: none;
    }
  }
}
</style>
