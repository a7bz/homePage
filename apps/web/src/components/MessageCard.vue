<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AppIcon from "./AppIcon.vue";
import AvatarMark from "./AvatarMark.vue";
import { settings } from "../lib/settings";

const { t } = useI18n();

const props = defineProps<{ clickable?: boolean; avatarClickable?: boolean }>();
const emit = defineEmits<{ click: []; avatarClick: [] }>();

/* 头像可点击时才显示手型光标与悬停反馈 */
function onAvatarClick() {
  if (props.avatarClickable) emit("avatarClick");
}
</script>

<template>
  <div class="message">
    <!-- Logo 区域 -->
    <div class="logo-row">
      <AvatarMark
        :src="settings.avatar"
        :name="settings.author"
        class="avatar"
        :class="{ 'avatar-clickable': avatarClickable }"
        :role="avatarClickable ? 'button' : undefined"
        :tabindex="avatarClickable ? 0 : undefined"
        :aria-label="avatarClickable ? t('github.open') : undefined"
        @click="onAvatarClick"
        @keydown.enter.prevent="onAvatarClick"
        @keydown.space.prevent="onAvatarClick"
      />
      <div class="name">
        <span class="bg">{{ settings.siteName }}</span>
        <span v-if="settings.description" class="sm">{{ settings.author }}</span>
      </div>
    </div>

    <!-- 简介卡片 -->
    <div class="description cards" @click="clickable ? $emit('click') : undefined">
      <div class="content">
        <AppIcon name="quote" class="quote quote-l" />
        <div class="text">
          <p class="hello">{{ settings.description || t("message.welcome") }}</p>
          <slot />
        </div>
        <AppIcon name="quote" class="quote quote-r" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.message {
  animation: fade 0.5s;
}

/* Logo 区域（同参考项目 max-width 460px，头像尺寸由 AvatarMark 按视口自适应） */
.logo-row {
  display: flex;
  align-items: center;
  gap: 1.4rem;
  max-width: 460px;

  @media (max-width: 720px) {
    max-width: 100%;
  }
}

.avatar {
  flex-shrink: 0;

  :deep(img),
  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

.avatar-clickable {
  cursor: pointer;
  transition: transform 0.3s;

  &:hover {
    transform: scale(1.04);
  }

  &:active {
    transform: scale(0.98);
  }
}

.name {
  display: flex;
  align-items: baseline;
  min-width: 0;

  .bg {
    font-family: "Pacifico-Regular", "Pacifico", cursive;
    font-weight: 400;
    font-size: clamp(2.6rem, 5vw, 4rem);
    color: #fff;
    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.45);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sm {
    margin-left: 0.8rem;
    font-size: clamp(1.1rem, 2vw, 1.5rem);
    color: rgba(255, 255, 255, 0.75);
    white-space: nowrap;

    /* 窄桌面隐藏后缀（同参考项目） */
    @media (min-width: 721px) and (max-width: 789px) {
      display: none;
    }
  }
}

.description {
  margin-top: 3.2rem;
  padding: 1rem;
  max-width: 460px;
  cursor: pointer;

  .content {
    display: flex;
    gap: 0.9rem;

    .quote {
      width: 1rem;
      height: 1rem;
      flex-shrink: 0;
      color: rgba(255, 255, 255, 0.45);
    }

    .quote-r {
      align-self: flex-end;
    }

    .text {
      flex: 1;
      min-width: 0;
      line-height: 2rem;
      margin: 0 0.75rem;
      color: rgba(255, 255, 255, 0.9);

      .hello {
        font-family: "Pacifico-Regular", "Pacifico", cursive;
        font-weight: 400;
        font-size: 1.05rem;
      }

      p {
        font-size: 0.92rem;
        color: rgba(255, 255, 255, 0.68);
      }
    }
  }
}

/* 320px 级窄屏：头像与标题再缩一档，保证站名和简介仍可读 */
@media (max-width: 400px) {
  .logo-row {
    gap: 1rem;
  }

  .name .bg {
    font-size: clamp(2.1rem, 9vw, 2.6rem);
  }

  .name .sm {
    margin-left: 0.6rem;
    font-size: 1rem;
  }

  .description {
    margin-top: 2.2rem;
    padding: 0.85rem;
  }

  .description .content {
    gap: 0.55rem;
  }

  .description .content .text {
    margin: 0 0.35rem;
    line-height: 1.8rem;
  }
}
</style>
