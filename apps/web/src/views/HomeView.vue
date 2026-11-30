<script setup lang="ts">
/**
 * 首页入口：按访客偏好切换界面风格。
 *
 * 每种风格都有**独立的布局组件**，不是同一套模板换皮：
 * - `neon`    → HomeNeon.vue    玻璃卡片 + 极光背景
 * - `classic` → HomeClassic.vue 原版壁纸左右分栏
 * - `minimal` → HomeMinimal.vue 文档式单栏 + 左侧索引
 * - `terminal`→ HomeTerminal.vue 可输入命令的终端
 * - `sunset`  → HomeSunset.vue  杂志封面式编排
 *
 * 用 v-if 而非 <component :is>：各布局的组件树、观察器与计时器完全不同，
 * 切换时整体重建更简单，也避免残留状态互相干扰。
 */
import { computed, watch } from "vue";
import { prefs } from "../lib/prefs";
import HomeClassic from "./HomeClassic.vue";
import HomeMinimal from "./HomeMinimal.vue";
import HomeNeon from "./HomeNeon.vue";
import HomeSunset from "./HomeSunset.vue";
import HomeTerminal from "./HomeTerminal.vue";

const style = computed(() => prefs.uiStyle);

/** 各布局高度差异很大，切换后回到顶部，避免停在半空 */
watch(style, () => {
  window.scrollTo({ top: 0, behavior: "auto" });
});
</script>

<template>
  <HomeClassic v-if="style === 'classic'" />
  <HomeMinimal v-else-if="style === 'minimal'" />
  <HomeTerminal v-else-if="style === 'terminal'" />
  <HomeSunset v-else-if="style === 'sunset'" />
  <HomeNeon v-else />
</template>
