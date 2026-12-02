<script setup lang="ts">
/**
 * 展示页背景：壁纸 / 渐变底 + 网格 + 极光光斑 + 粒子 + 扫描线。
 * 全部使用 CSS / Canvas，避免额外依赖。
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { settings } from "../../lib/settings";
import { prefs, coverUrl } from "../../lib/prefs";
import { resolveMediaUrl } from "../../lib/media";

const LOCAL_BG_COUNT = 10;
const bgRandom = Math.floor(Math.random() * LOCAL_BG_COUNT + 1);

const remoteCover = computed(() => coverUrl(prefs.coverType));
const src = computed(() => {
  if (remoteCover.value) return remoteCover.value;
  if (settings.cover) return resolveMediaUrl(settings.cover);
  return `/images/background${bgRandom}.jpg`;
});

const loaded = ref(false);
const errored = ref(false);

const canvas = ref<HTMLCanvasElement | null>(null);
let raf = 0;
let resize = () => {};
let stop = () => {};

onMounted(() => {
  const el = canvas.value;
  if (!el) return;
  const ctx = el.getContext("2d");
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0;
  let h = 0;
  /* 粒子的柔光用预渲染精灵，dpr 上限收窄到 1.5，避免高刷屏上过度绘制 */
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  /** 粒子取色：跟随皮肤 token（--h-particle-rgb / --h-particle2-rgb） */
  const readRgb = (name: string, fallback: string) => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return raw || fallback;
  };
  let rgbA = readRgb("--h-particle-rgb", "125 211 252");
  let rgbB = readRgb("--h-particle2-rgb", "167 139 250");

  type P = { x: number; y: number; vx: number; vy: number; r: number; alt: boolean };
  let parts: P[] = [];

  /** "125 211 252" → "rgba(125, 211, 252, a)" */
  const toRgba = (rgb: string, alpha: number) => {
    const [r, g, b] = rgb.split(/[\s,]+/).map(Number);
    return `rgba(${r || 0}, ${g || 0}, ${b || 0}, ${alpha})`;
  };

  /** 预渲染一颗带柔光的粒子精灵，替代每帧逐粒子的 shadowBlur */
  const makeSprite = (rgb: string) => {
    const size = 64;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = size;
    const sctx = sprite.getContext("2d");
    if (!sctx) return sprite;
    const grad = sctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, toRgba(rgb, 0.9));
    grad.addColorStop(0.4, toRgba(rgb, 0.28));
    grad.addColorStop(1, toRgba(rgb, 0));
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
    return sprite;
  };

  let spriteA = makeSprite(rgbA);
  let spriteB = makeSprite(rgbB);

  const buildSprites = () => {
    spriteA = makeSprite(rgbA);
    spriteB = makeSprite(rgbB);
  };

  const build = () => {
    w = el.clientWidth;
    h = el.clientHeight;
    el.width = Math.max(1, Math.floor(w * dpr));
    el.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(64, Math.round((w * h) / 24000));
    parts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.7 + 0.5,
      alt: Math.random() >= 0.55,
    }));
  };

  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -6) p.x = w + 6;
      if (p.x > w + 6) p.x = -6;
      if (p.y < -6) p.y = h + 6;
      if (p.y > h + 6) p.y = -6;

      const sprite = p.alt ? spriteA : spriteB;
      const size = p.r * 8;
      ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
    }
  };

  /* 粒子移动很慢，30fps 已经看不出差别，CPU 占用却能减半 */
  let lastDraw = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - lastDraw < 33) return;
    lastDraw = now;
    frame();
  };

  const start = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const halt = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  build();
  if (reduced) frame();
  else start();

  /* 切到后台时彻底停掉绘制，回来再续上 */
  const onVisibility = () => {
    if (document.hidden) halt();
    else if (!reduced) start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  /* 拖拽窗口时 resize 会高频触发，合并到一帧再重建，避免反复读样式 + 重绘粒子 */
  let resizeRaf = 0;
  resize = () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      rgbA = readRgb("--h-particle-rgb", rgbA);
      rgbB = readRgb("--h-particle2-rgb", rgbB);
      buildSprites();
      build();
      if (reduced) frame();
    });
  };
  window.addEventListener("resize", resize, { passive: true });

  /* 换肤后取色会变，重建精灵即可（不需要重建粒子） */
  const observer = new MutationObserver(() => {
    rgbA = readRgb("--h-particle-rgb", rgbA);
    rgbB = readRgb("--h-particle2-rgb", rgbB);
    buildSprites();
    if (reduced) frame();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-ui", "class"],
  });

  stop = () => {
    halt();
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = 0;
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    observer.disconnect();
  };
});

onUnmounted(() => stop());
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <!-- 壁纸 -->
    <div class="wallpaper">
      <img
        v-if="src && !errored"
        v-show="loaded"
        class="wall-img"
        :src="src"
        alt=""
        @load="loaded = true"
        @error.once="errored = true"
      />
      <div v-if="!src || errored" class="wall-fallback" />
      <div class="wall-veil" />
      <div class="wall-scan" />
    </div>

    <!-- 网格 -->
    <div class="grid" />

    <!-- 极光光斑 -->
    <div class="aurora aurora-a" />
    <div class="aurora aurora-b" />
    <div class="aurora aurora-c" />

    <!-- 粒子 -->
    <canvas ref="canvas" class="particles" />

    <!-- 暗角 -->
    <div class="vignette" />
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background: var(--h-backdrop);
}

.wallpaper {
  position: absolute;
  inset: 0;
}

.wall-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: var(--h-wall-filter);
  opacity: var(--h-wall-opacity);
  transform: scale(1.04);
  animation: h-wall-in 1.1s cubic-bezier(0.22, 0.68, 0.32, 1) forwards;
}

@keyframes h-wall-in {
  from {
    opacity: 0;
    transform: scale(1.16);
    filter: saturate(1.4) blur(14px);
  }
  to {
    opacity: var(--h-wall-opacity);
    transform: scale(1.04);
    filter: var(--h-wall-filter);
  }
}

.wall-fallback {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(90% 70% at 20% 15%, rgb(var(--h-cyan) / 0.22), transparent 60%),
    radial-gradient(80% 70% at 85% 70%, rgb(var(--h-violet) / 0.2), transparent 62%),
    radial-gradient(70% 60% at 50% 110%, rgb(var(--h-pink) / 0.16), transparent 65%);
}

.wall-veil {
  position: absolute;
  inset: 0;
  background: var(--h-veil);
}

.wall-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 22%;
  background: linear-gradient(
    180deg,
    transparent,
    rgb(var(--h-cyan) / 0.06),
    transparent
  );
  animation: h-scan 9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.grid {
  position: absolute;
  inset: -20%;
  background-image:
    linear-gradient(var(--h-grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--h-grid-line) 1px, transparent 1px);
  background-size: 56px 56px;
  transform: perspective(560px) rotateX(62deg) translateY(8%);
  transform-origin: 50% 100%;
  mask-image: radial-gradient(70% 55% at 50% 42%, #000 0%, transparent 78%);
  -webkit-mask-image: radial-gradient(70% 55% at 50% 42%, #000 0%, transparent 78%);
  opacity: 0.85;
  animation: h-drift 34s ease-in-out infinite;
}

.aurora {
  position: absolute;
  border-radius: 50%;
  filter: blur(110px);
  opacity: var(--h-aurora-opacity);
  mix-blend-mode: var(--h-aurora-blend);
}

.aurora-a {
  width: 46rem;
  height: 46rem;
  top: -16rem;
  left: -12rem;
  background: radial-gradient(circle, rgb(var(--h-cyan) / 0.75), transparent 68%);
  animation: h-float 22s ease-in-out infinite;
}

.aurora-b {
  width: 52rem;
  height: 52rem;
  right: -18rem;
  top: 12%;
  background: radial-gradient(circle, rgb(var(--h-violet) / 0.7), transparent 68%);
  animation: h-float 27s ease-in-out infinite reverse;
}

.aurora-c {
  width: 40rem;
  height: 40rem;
  left: 32%;
  bottom: -18rem;
  background: radial-gradient(circle, rgb(var(--h-pink) / 0.5), transparent 70%);
  animation: h-float 31s ease-in-out infinite;
}

.particles {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.75;
}

.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: var(--h-vignette);
}

@media (prefers-reduced-motion: reduce) {
  .wall-img,
  .grid,
  .aurora,
  .wall-scan {
    animation: none;
  }
}

/* 小屏 / 触屏：光斑与网格的持续动画收益低、开销高，直接关掉 */
@media (max-width: 900px), (pointer: coarse) {
  .grid,
  .aurora,
  .wall-scan {
    animation: none;
  }

  .aurora {
    filter: blur(70px);
  }
}
</style>
