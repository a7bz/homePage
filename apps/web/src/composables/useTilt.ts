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
  let pending: { rx: number; ry: number } | null = null;
  let hovered = false;

  const apply = () => {
    raf = 0;
    const el = target.value;
    if (!el || !pending) return;
    el.style.setProperty("--rx", `${pending.rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${pending.ry.toFixed(2)}deg`);
    pending = null;
  };

  const onMove = (e: PointerEvent) => {
    const el = target.value;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    pending = { rx: (0.5 - py) * max * 2, ry: (px - 0.5) * max * 2 };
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
