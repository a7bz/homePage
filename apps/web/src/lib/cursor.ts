/**
 * 自定义鼠标指针（移植自 imsyy/home src/utils/cursor.js）
 * 白色圆点 + 缓动跟随，按下时缩小；触屏设备自动禁用。
 *
 * 性能要点：
 * - 用 transform 而不是 left/top，位移交给合成层，不触发布局；
 * - 全局只有一个 rAF 循环，鼠标停下即停；
 * - 监听器全部 passive，且统一在 destroy 里移除。
 */

const lerp = (a: number, b: number, n: number): number => {
  if (Math.abs(b - a) < 0.1) return b;
  return a + (b - a) * n;
};

/** 指针与鼠标点的偏移（18px 圆点，-9 使其居中） */
const OFFSET = 9;

class Cursor {
  private el: HTMLDivElement | null = null;
  private styleEl: HTMLStyleElement | null = null;
  private raf = 0;
  private x = 0;
  private y = 0;
  private targetX = 0;
  private targetY = 0;
  private shown = false;
  private pressed = false;

  private onMove = (e: PointerEvent) => {
    this.targetX = e.clientX - OFFSET;
    this.targetY = e.clientY - OFFSET;
    if (!this.shown) {
      // 第一次移动时直接吸附到指针位置，避免从左上角飞过来
      this.shown = true;
      this.x = this.targetX;
      this.y = this.targetY;
      this.el?.classList.remove("hidden");
      this.paint();
    }
    this.schedule();
  };

  private onEnter = () => {
    this.el?.classList.remove("hidden");
  };

  private onLeave = () => {
    this.el?.classList.add("hidden");
  };

  private onDown = () => {
    this.pressed = true;
    this.paint();
  };

  private onUp = () => {
    this.pressed = false;
    this.paint();
  };

  private paint() {
    const el = this.el;
    if (!el) return;
    el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) scale(${
      this.pressed ? 0.5 : 1
    })`;
  }

  private schedule() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    this.raf = 0;
    this.x = lerp(this.x, this.targetX, 0.35);
    this.y = lerp(this.y, this.targetY, 0.35);
    this.paint();
    if (Math.abs(this.targetX - this.x) > 0.4 || Math.abs(this.targetY - this.y) > 0.4) {
      this.schedule();
    }
  };

  create() {
    if (!this.el) {
      this.el = document.createElement("div");
      this.el.id = "cursor";
      this.el.classList.add("hidden");
      document.body.append(this.el);
    }
    if (!this.styleEl) {
      // 覆盖原生指针为小白点
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `* {cursor: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='10px' height='10px'><circle cx='4' cy='4' r='4' fill='white' /></svg>") 4 4, auto !important}`;
      document.body.appendChild(this.styleEl);
    }
  }

  init() {
    window.addEventListener("pointermove", this.onMove, { passive: true });
    document.addEventListener("pointerenter", this.onEnter, { passive: true });
    document.addEventListener("pointerleave", this.onLeave, { passive: true });
    window.addEventListener("pointerdown", this.onDown, { passive: true });
    window.addEventListener("pointerup", this.onUp, { passive: true });
    window.addEventListener("pointercancel", this.onUp, { passive: true });
  }

  destroy() {
    window.removeEventListener("pointermove", this.onMove);
    document.removeEventListener("pointerenter", this.onEnter);
    document.removeEventListener("pointerleave", this.onLeave);
    window.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.styleEl?.remove();
    this.styleEl = null;
    this.el?.remove();
    this.el = null;
  }
}

export default function cursorInit(): () => void {
  if (window.matchMedia("(pointer: coarse)").matches) {
    return () => {}; // 触屏不启用
  }
  const c = new Cursor();
  c.create();
  c.init();
  return () => c.destroy();
}
