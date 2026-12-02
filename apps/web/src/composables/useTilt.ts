import { onMounted, onUnmounted, type Ref } from "vue";

type TiltOptions = {
  /** 最大旋转角度 */
  max?: number;
  /** 元素抬升高度（px） */
  lift?: number;
};

/**
 * 3D 倾斜 + 鼠标高光跟随。
 * 直接写入 CSS 变量（--rx / --ry / --lift / --lift-scale / --gx / --gy），避免逐帧触发 Vue 更新。
 */
export function useTilt(target: Ref<HTMLElement | null>, opts: TiltOptions = {}) {
  const max = opts.max ?? 7;
  const lift = opts.lift ?? 14;

  let raf = 0;
  let pending: { x: number; y: number } | null = null;
  let hovered = false;

  /* 所有读取（getBoundingClientRect）与写入统一放到一帧里，避免 pointermove 事件里反复触发布局 */
  const apply = () => {
    raf = 0;
    const el = target.value;
    if (!el || !pending) return;
    const { x, y } = pending;
    pending = null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (x - rect.left) / rect.width;
    const py = (y - rect.top) / rect.height;
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--rx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
  };

  const onMove = (e: PointerEvent) => {
    pending = { x: e.clientX, y: e.clientY };
    if (!raf) raf = requestAnimationFrame(apply);
  };

  const onEnter = () => {
    hovered = true;
    const el = target.value;
    if (!el) return;
    el.style.setProperty("--lift", `${lift}px`);
    /* 与 .h-tilt 的 perspective(1100px) 对齐，用放大代替 translateZ 的透视抬升 */
    el.style.setProperty("--lift-scale", (1 + lift / 1100).toFixed(4));
  };

  const onLeave = () => {
    hovered = false;
    pending = null;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    const el = target.value;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0px");
    el.style.setProperty("--lift-scale", "1");
  };

  onMounted(() => {
    const el = target.value;
    if (!el) return;
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
  });

  onUnmounted(() => {
    const el = target.value;
    el?.removeEventListener("pointermove", onMove);
    el?.removeEventListener("pointerenter", onEnter);
    el?.removeEventListener("pointerleave", onLeave);
    if (raf) cancelAnimationFrame(raf);
    if (hovered) onLeave();
  });
}
