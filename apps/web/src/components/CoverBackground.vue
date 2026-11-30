<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { settings } from "../lib/settings";
import { prefs, coverUrl } from "../lib/prefs";
import GradientBackdrop from "./GradientBackdrop.vue";

/* 壁纸加载状态 */
const imgLoaded = ref(false);

/* 壁纸：prefs 0=默认（随机本地壁纸或后台配置图）1=每日一图 2=风景 3=动漫 */
const LOCAL_BG_COUNT = 10;
const bgRandom = Math.floor(Math.random() * LOCAL_BG_COUNT + 1);

const remoteCover = computed(() => coverUrl(prefs.coverType));
const src = computed(() => {
  if (remoteCover.value) return remoteCover.value;
  if (settings.cover) return settings.cover;
  return `/images/background${bgRandom}.jpg`;
});

const errored = ref(false);
watch(src, () => {
  errored.value = false;
  imgLoaded.value = false;
});
</script>

<template>
  <!-- 结构与 imsyy/home Background.vue 一致：壁纸 + 单层 gray 遮罩 -->
  <div class="cover" aria-hidden="true">
    <img
      v-if="src && !errored"
      v-show="imgLoaded"
      class="bg"
      :src="src"
      alt="cover"
      @load="imgLoaded = true"
      @error.once="errored = true"
    />
    <GradientBackdrop v-if="!src || errored" class="bg" />
    <div class="gray" />
  </div>
</template>

<style scoped>
.cover {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  background-color: #333;
}

.bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  backface-visibility: hidden;
  filter: blur(20px) brightness(0.3);
  transition: filter 0.3s, transform 0.3s;
  animation: fade-blur-in 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  animation-delay: 0.45s;
}

.gray {
  opacity: 1;
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(rgba(0, 0, 0, 0) 0, rgba(0, 0, 0, 0.5) 100%),
    radial-gradient(rgba(0, 0, 0, 0) 33%, rgba(0, 0, 0, 0.3) 166%);
  transition: 1.5s;
}

/* 减少动态效果时直接呈现清晰壁纸（等价于动画终态） */
@media (prefers-reduced-motion: reduce) {
  .bg {
    animation: none;
    filter: none;
  }
}
</style>
