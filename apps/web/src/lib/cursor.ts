/**
 * 自定义鼠标指针（移植自 imsyy/home src/utils/cursor.js）
 * 白色圆点 + 缓动跟随，按下时缩小；触屏设备自动禁用。
 */

const lerp = (a: number, b: number, n: number): number => {
  if (Math.round(a) === b) return b;
  return (1 - n) * a + n * b;
};

class Cursor {
  pos: { curr: { x: number; y: number } | null; prev: { x: number; y: number } | null } = {
    curr: null,
    prev: null,
  };
  cursor!: HTMLDivElement;
  scr!: HTMLStyleElement;
  private raf = 0;

  move(left: number, top: number) {
    this.cursor.style.left = `${left}px`;
    this.cursor.style.top = `${top}px`;
  }

  create() {
    if (!this.cursor) {
      this.cursor = document.createElement("div");
      this.cursor.id = "cursor";
      this.cursor.classList.add("hidden");
      document.body.append(this.cursor);
    }
    // 覆盖原生指针为小白点
    document.body.appendChild((this.scr = document.createElement("style")));
    this.scr.innerHTML = `* {cursor: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='10px' height='10px'><circle cx='4' cy='4' r='4' fill='white' /></svg>") 4 4, auto !important}`;
  }

  destroy() {
    this.scr?.remove();
    this.cursor?.remove();
    document.onmousemove = document.onmouseenter = document.onmouseleave = null;
    document.onmousedown = document.onmouseup = null;
    cancelAnimationFrame(this.raf);
  }

  init() {
    document.onmousemove = (e) => {
      if (this.pos.curr == null) this.move(e.clientX - 8, e.clientY - 8);
      this.pos.curr = { x: e.clientX - 8, y: e.clientY - 8 };
      this.cursor.classList.remove("hidden");
      this.render();
    };
    document.onmouseenter = () => this.cursor.classList.remove("hidden");
    document.onmouseleave = () => this.cursor.classList.add("hidden");
    document.onmousedown = () => this.cursor.classList.add("active");
    document.onmouseup = () => this.cursor.classList.remove("active");
  }

  render() {
    if (this.pos.prev && this.pos.curr) {
      this.pos.prev.x = lerp(this.pos.prev.x, this.pos.curr.x, 0.35);
      this.pos.prev.y = lerp(this.pos.prev.y, this.pos.curr.y, 0.35);
      this.move(this.pos.prev.x, this.pos.prev.y);
    } else if (this.pos.curr) {
      this.pos.prev = { ...this.pos.curr };
    }
    if (this.pos.curr && this.pos.prev) {
      const dx = Math.abs(this.pos.curr.x - this.pos.prev.x);
      const dy = Math.abs(this.pos.curr.y - this.pos.prev.y);
      if (dx > 0.5 || dy > 0.5) {
        this.raf = requestAnimationFrame(() => this.render());
      }
    }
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
