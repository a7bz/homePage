<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import SettingsPanel from "./SettingsPanel.vue";

const { t, tm } = useI18n();

defineProps<{ show: boolean }>();
const emit = defineEmits<{ close: [] }>();

/** 更新日志分中英两份，文案在 locales 里维护。 */
const changelogAdded = computed(() => tm("more.added") as unknown as string[]);
const changelogFixed = computed(() => tm("more.fixed") as unknown as string[]);
</script>

<template>
  <Transition name="fade">
    <section v-if="show" class="more" @click="emit('close')">
      <div class="set" @click.stop>
        <button type="button" class="close" :aria-label="t('settings.close')" @click="emit('close')">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 12.1-1.4 1.4L12 13.4l-2.1 2.1-1.4-1.4 2.1-2.1-2.1-2.1 1.4-1.4 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1Z" />
          </svg>
        </button>

        <div class="cols">
          <!-- 左：站名 + 版本 + 更新日志 -->
          <div class="left">
            <div class="logo">
              <span class="bg">{{ t("settings.title") }}</span>
            </div>
            <div class="version">
              <div class="num">v 1.0</div>
            </div>
            <div class="update cards">
              <div class="card-header">
                <span>{{ t("settings.changelog") }}</span>
              </div>
              <div class="upnote">
                <div v-for="item in changelogAdded" :key="item" class="uptext">
                  <svg class="u-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  {{ item }}
                </div>
                <div v-for="item in changelogFixed" :key="item" class="uptext">
                  <svg class="u-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M12 8v5m0 3h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z" />
                  </svg>
                  {{ item }}
                </div>
              </div>
            </div>
          </div>

          <!-- 右：全局设置 -->
          <div class="right">
            <div class="title">
              <svg class="t-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.5a.5.5 0 0 0 .1-.7l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.3 1a7.6 7.6 0 0 0-1.7-1l-.3-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.3 2.5c-.6.2-1.2.6-1.7 1l-2.3-1a.5.5 0 0 0-.6.2L3.1 8.8a.5.5 0 0 0 .1.7l2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5a.5.5 0 0 0-.1.7l1.9 3.3c.1.2.4.3.6.2l2.3-1c.5.4 1.1.7 1.7 1l.3 2.5c0 .2.3.4.5.4h3.8c.2 0 .5-.2.5-.4l.3-2.5c.6-.2 1.2-.6 1.7-1l2.3 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.7l-2-1.5ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
              </svg>
              <span class="name">{{ t("settings.title") }}</span>
            </div>
            <SettingsPanel />
          </div>
        </div>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.more {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #00000080;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  z-index: 50;
  animation: fade 0.5s;
}

.set {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  height: 80%;
  background: rgb(255 255 255 / 14%);
  border-radius: 6px;
  padding: 40px;

  .close {
    position: absolute;
    top: 14px;
    right: 14px;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    padding: 8px;
    border: 0;
    background: none;
    color: #ffffff60;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.3s, transform 0.3s, color 0.3s;
    z-index: 2;

    svg {
      width: 100%;
      height: 100%;
    }

    &:hover {
      transform: scale(1.15);
      color: #ffffff90;
    }

    &:active {
      transform: scale(1);
    }
  }

  /* 桌面端悬停/聚焦才显示关闭按钮；触屏设备始终显示 */
  &:hover .close,
  &:focus-within .close {
    opacity: 1;
  }

  @media (hover: none) {
    .close {
      opacity: 1;
    }
  }

  .cols {
    display: flex;
    gap: 40px;
    width: 100%;
    height: 100%;
  }

  .left {
    width: 42%;
    height: 100%;
    padding-bottom: 20px;
    display: flex;
    flex-direction: column;

    .logo {
      font-family: "Pacifico-Regular", "Pacifico", cursive;
      color: #fff;
      padding-left: 22px;
      height: 180px;
      min-height: 120px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;

      .bg {
        font-size: 4.2rem;
        line-height: 1.4;
      }
    }

    .version {
      display: flex;
      align-items: center;
      padding-left: 22px;

      .num {
        font-size: 1.7rem;
        font-family: "Pacifico-Regular", "Pacifico", cursive;
        color: #fff;
      }
    }

    .update {
      margin-top: 24px;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;

      .card-header {
        padding: 14px 20px;
        font-weight: 700;
        color: #fff;
        background-color: #ffffff30;
        border-radius: 8px 8px 0 0;
      }

      .upnote {
        flex: 1;
        min-height: 0;
        padding: 20px;
        overflow-y: auto;

        .uptext {
          display: flex;
          align-items: center;
          padding-bottom: 14px;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);

          &:last-child {
            padding-bottom: 0;
          }

          .u-icon {
            width: 20px;
            height: 20px;
            margin-right: 10px;
            flex-shrink: 0;
            color: rgba(255, 255, 255, 0.7);
          }
        }
      }
    }
  }

  .right {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    overflow-y: auto;
    padding-right: 4px;

    .title {
      display: flex;
      align-items: center;
      font-size: 18px;
      margin-bottom: 16px;
      color: #fff;

      .t-icon {
        width: 26px;
        height: 26px;
        margin-right: 8px;
        color: #ffffff90;
      }
    }
  }

  @media (max-width: 860px) {
    /* 手机端改成底部面板：单列、贴底、可用拇指关闭 */
    top: auto;
    bottom: 0;
    left: 0;
    transform: none;
    width: 100%;
    height: auto;
    max-height: 92svh;
    padding: 20px 18px calc(20px + env(safe-area-inset-bottom, 0px));
    border-radius: 16px 16px 0 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;

    .close {
      top: 10px;
      right: 10px;
      width: 40px;
      height: 40px;
      padding: 10px;
      opacity: 1;
    }

    .cols {
      flex-direction: column;
      gap: 24px;
    }

    /* 手机端把「界面风格」放到最前面，更新日志移到后面 */
    .right {
      order: 1;
    }

    .left {
      order: 2;
      width: 100%;
      height: auto;

      .logo {
        height: auto;
        min-height: 0;
        padding-left: 0;

        .bg {
          font-size: 2.6rem;
        }
      }

      .version {
        padding-left: 0;
      }
    }

    .right {
      width: 100%;
      height: auto;
    }
  }
}
</style>
