<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useQuery } from "@tanstack/vue-query";
import type { SocialLink } from "@homepage/shared";
import { api } from "../lib/api";
import { localized } from "../lib/localized";
import AppIcon from "./AppIcon.vue";

const { t } = useI18n();

const { data: socials } = useQuery({ queryKey: ["socials"], queryFn: api.listSocials });

const items = computed<SocialLink[]>(() =>
  (socials.value ?? []).map((s) => ({ ...s, label: localized(s.label, s.labelEn) })),
);

const tip = ref(t("social.defaultTip"));

function tipFor(link: SocialLink): string {
  const key = `social.tip.${link.icon}`;
  const translated = t(key);
  return translated === key ? t("social.defaultTip") : translated;
}

function onEnter(link: SocialLink) {
  tip.value = tipFor(link);
}

function onLeave() {
  tip.value = t("social.defaultTip");
}
</script>

<template>
  <div class="social">
    <div class="link">
      <a
        v-for="item in items"
        :key="item.id"
        :href="item.url"
        target="_blank"
        rel="noopener"
        :aria-label="item.label"
        @mouseenter="onEnter(item)"
        @mouseleave="onLeave"
      >
        <AppIcon :name="item.icon" class="icon" />
      </a>
    </div>
    <span class="tip">{{ tip }}</span>
  </div>
</template>

<style scoped>
.social {
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 460px;
  width: 100%;
  height: 42px;
  border-radius: 6px;
  animation: fade 0.5s;
  transition: background-color 0.3s, backdrop-filter 0.3s;

  .link {
    display: flex;
    align-items: center;
    justify-content: center;

    a {
      display: inherit;

      .icon {
        width: 24px;
        height: 24px;
        margin: 0 12px;
        color: #fff;
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4));
        transition: transform 0.3s, color 0.3s;

        &:hover {
          transform: scale(1.1);
          color: rgb(147, 178, 255);
        }

        &:active {
          transform: scale(1);
        }
      }
    }
  }

  .tip {
    display: none;
    margin-right: 12px;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.85);
    animation: fade 0.5s;
  }

  /* 悬停背景/提示仅在桌面端生效，避免触屏点击后粘滞（同参考项目） */
  @media (min-width: 768px) {
    &:hover {
      background-color: #00000040;
      backdrop-filter: blur(5px);

      .tip {
        display: block;
      }
    }
  }

  @media (max-width: 840px) {
    max-width: 100%;
    justify-content: center;

    .link {
      justify-content: space-evenly !important;
      width: 90%;
    }

    .tip {
      display: none !important;
    }
  }

  /* 窄屏且社交图标较多时允许换行，避免溢出容器 */
  @media (max-width: 420px) {
    height: auto;

    .link {
      flex-wrap: wrap;
      gap: 0.35rem 0;
      width: 100%;
      padding: 0 0.25rem;
    }

    .link a .icon {
      margin: 0 8px;
    }
  }
}
</style>
