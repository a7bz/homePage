<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { DEFAULT_AVATAR } from "../lib/settings";
import { resolveMediaUrl } from "../lib/media";

const props = defineProps<{ src?: string; name?: string; size?: number }>();

const initial = computed(() => (props.name?.trim().slice(0, 1) || "N").toUpperCase());
const hue = computed(() => {
  const s = props.name ?? "";
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
});

/** 视口宽度：头像按屏幕收缩，避免在手机上一屏只放得下头像 */
const viewport = ref(typeof window === "undefined" ? 1280 : window.innerWidth);

function onResize() {
  viewport.value = window.innerWidth;
}

onMounted(() => window.addEventListener("resize", onResize, { passive: true }));
onUnmounted(() => window.removeEventListener("resize", onResize));

/* 头像像素尺寸（默认 120，同参考项目；窄屏按比例缩小） */
const px = computed(() => {
  let size = props.size ?? 120;
  if (viewport.value <= 400) size = Math.round(size * 0.68);
  else if (viewport.value <= 768) size = Math.round(size * 0.84);
  return `${size}px`;
});

/* 头像地址：留空时用内置的 logo.png */
const source = computed(() => resolveMediaUrl(props.src) || DEFAULT_AVATAR);

/* 图片加载失败时回退到首字母 SVG */
const failed = ref(false);
watch(source, () => {
  failed.value = false;
});
</script>

<template>
  <div class="relative" :style="{ width: px, height: px }">
    <div
      class="absolute -inset-2 rounded-full bg-gradient-to-tr from-accent to-accent-2 opacity-35 blur-2xl"
      aria-hidden="true"
    />
    <img
      v-if="!failed"
      class="relative h-full w-full rounded-full object-cover shadow-2xl ring-2 ring-white/25"
      :src="source"
      :alt="name"
      @error="failed = true"
    />
    <svg
      v-else
      class="relative h-full w-full rounded-full shadow-2xl ring-2 ring-white/25"
      viewBox="0 0 128 128"
      role="img"
      :aria-label="name"
    >
      <defs>
        <linearGradient :id="`av-${hue}`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" :stop-color="`hsl(${hue} 68% 58%)`" />
          <stop offset="100%" :stop-color="`hsl(${(hue + 45) % 360} 68% 45%)`" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" :fill="`url(#av-${hue})`" />
      <text
        x="64"
        y="64"
        text-anchor="middle"
        dominant-baseline="central"
        font-family="Pacifico, cursive"
        font-size="60"
        fill="#ffffff"
        fill-opacity="0.95"
      >
        {{ initial }}
      </text>
    </svg>
  </div>
</template>
