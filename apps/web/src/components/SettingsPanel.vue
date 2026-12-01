<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { prefs, type CoverType, type LoopMode } from "../lib/prefs";
import { uiStyles } from "../lib/uiStyle";

const { t } = useI18n();

const activeName = ref("0");

function toggle(name: string) {
  activeName.value = activeName.value === name ? "" : name;
}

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
</script>

<template>
  <div class="setting">
    <!-- 界面风格 -->
    <div class="group">
      <button type="button" class="group-header" @click="toggle('0')">
        <span>{{ t("settings.uiStyle") }}</span>
        <svg class="chev" :class="{ open: activeName === '0' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div v-show="activeName === '0'" class="group-body">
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
          </button>
        </div>
        <p class="style-tip">{{ t("settings.uiStyleTip") }}</p>
      </div>
    </div>

    <!-- 个性壁纸 -->
    <div class="group">
      <button type="button" class="group-header" @click="toggle('1')">
        <span>{{ t("settings.wallpaper") }}</span>
        <svg class="chev" :class="{ open: activeName === '1' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div v-show="activeName === '1'" class="group-body">
        <div class="radio-row">
          <button
            v-for="ct in coverTypes"
            :key="ct.value"
            type="button"
            class="radio"
            :class="{ checked: prefs.coverType === ct.value }"
            @click="prefs.coverType = ct.value"
          >
            <span class="dot" />
            {{ t(ct.key) }}
          </button>
        </div>
      </div>
    </div>

    <!-- 播放器配置 -->
    <div class="group">
      <button type="button" class="group-header" @click="toggle('3')">
        <span>{{ t("settings.player") }}</span>
        <svg class="chev" :class="{ open: activeName === '3' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div v-show="activeName === '3'" class="group-body">
        <div class="item">
          <span class="text">{{ t("settings.autoplay") }}</span>
          <button
            type="button"
            class="switch"
            :class="{ on: prefs.playerAutoplay }"
            @click="prefs.playerAutoplay = !prefs.playerAutoplay"
          >
            <span class="knob" />
          </button>
        </div>
        <div class="item">
          <span class="text">{{ t("settings.shuffle") }}</span>
          <button
            type="button"
            class="switch"
            :class="{ on: prefs.playerOrder === 'random' }"
            @click="prefs.playerOrder = prefs.playerOrder === 'random' ? 'list' : 'random'"
          >
            <span class="knob" />
          </button>
        </div>
        <div class="item">
          <span class="text">{{ t("settings.loopMode") }}</span>
          <div class="radio-row small">
            <button
              v-for="lm in loopModes"
              :key="lm.value"
              type="button"
              class="radio"
              :class="{ checked: prefs.playerLoop === lm.value }"
              @click="prefs.playerLoop = lm.value"
            >
              <span class="dot" />
              {{ t(lm.key) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 个性化调整 -->
    <div class="group">
      <button type="button" class="group-header" @click="toggle('2')">
        <span>{{ t("settings.custom") }}</span>
        <svg class="chev" :class="{ open: activeName === '2' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div v-show="activeName === '2'" class="group-body">
        <div class="item">
          <span class="text">{{ t("settings.siteStart") }}</span>
          <button
            type="button"
            class="switch"
            :class="{ on: prefs.siteStartShow }"
            @click="prefs.siteStartShow = !prefs.siteStartShow"
          >
            <span class="knob" />
          </button>
        </div>
        <div class="item">
          <span class="text">{{ t("settings.footerBlur") }}</span>
          <button
            type="button"
            class="switch"
            :class="{ on: prefs.footerBlur }"
            @click="prefs.footerBlur = !prefs.footerBlur"
          >
            <span class="knob" />
          </button>
        </div>
      </div>
    </div>

    <!-- 其他设置 -->
    <div class="group">
      <button type="button" class="group-header" @click="toggle('4')">
        <span>{{ t("settings.other") }}</span>
        <svg class="chev" :class="{ open: activeName === '4' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div v-show="activeName === '4'" class="group-body">
        <div class="item">
          <span class="text">{{ t("settings.otherTip") }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.setting {
  width: 100%;

  .group {
    margin-bottom: 10px;
    border-radius: 8px;
    overflow: hidden;
    background-color: #ffffff10;

    &:last-child {
      margin-bottom: 0;
    }

    .group-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 13px 18px;
      border: 0;
      background-color: #ffffff30;
      color: #fff;
      font-size: 15px;
      font-family: inherit;
      cursor: pointer;
      transition: background-color 0.3s;

      &:hover {
        background-color: #ffffff3d;
      }

      .chev {
        width: 16px;
        height: 16px;
        color: rgba(255, 255, 255, 0.6);
        transition: transform 0.3s;

        &.open {
          transform: rotate(180deg);
        }
      }
    }

    .group-body {
      padding: 18px 20px;
    }

    .item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.92);

      & + .item {
        margin-top: 14px;
      }
    }
  }

  .switch {
    position: relative;
    width: 40px;
    height: 20px;
    border: 0;
    border-radius: 999px;
    background-color: #ffffff30;
    cursor: pointer;
    transition: background-color 0.3s;

    .knob {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.3s;
    }

    &.on {
      background-color: #ffffff66;

      .knob {
        transform: translateX(20px);
      }
    }
  }

  .radio-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    &.small {
      gap: 6px;
    }
  }

  /* ---------- 界面风格 ---------- */
  .style-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .style-card {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-width: 0;
    padding: 8px 10px;
    border: 1px solid #ffffff20;
    border-radius: 8px;
    background: #ffffff10;
    color: rgba(255, 255, 255, 0.85);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.3s, background-color 0.3s;

    &:hover {
      border-color: #ffffff40;
      background: #ffffff1a;
    }

    &.active {
      border-color: #ffffffa0;
      background: #ffffff1f;
      color: #fff;
    }

    .style-swatch {
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      border-radius: 6px;
      border: 1px solid #ffffff30;
    }

    .style-text {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }

    .style-name {
      font-size: 13px;
      font-weight: 600;
    }

    .style-desc {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.55);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .style-tip {
    margin: 8px 0 0;
    font-size: 11px;
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.5);
  }

  .radio {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border: 2px solid transparent;
    border-radius: 8px;
    background: #ffffff26;
    color: #fff;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: border-color 0.3s, background-color 0.3s;

    .dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid #eeeeee;
      background: #ffffff06;
      transition: background-color 0.3s;
    }

    &:hover {
      background: #ffffff33;
    }

    &.checked {
      border-color: #eeeeee;
      background: #ffffff06;

      .dot {
        background-color: #ffffff30;
        border-color: #fff;
      }
    }
  }
}
</style>
