import { onMounted, onUnmounted } from "vue";

/**
 * 滚动进场：为带 `data-reveal` 的元素在进入视口时添加 `.is-visible`。
 * 使用 IntersectionObserver，一次性观察。
 */
export function useReveal(root?: () => HTMLElement | null) {
  let observer: IntersectionObserver | null = null;

  const collect = () => {
    const scope = root?.() ?? document.body;
    return Array.from(scope.querySelectorAll<HTMLElement>("[data-reveal]"));
  };

  onMounted(() => {
    if (typeof IntersectionObserver === "undefined") {
      collect().forEach((el) => el.classList.add("is-visible"));
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add("is-visible");
          observer?.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    collect().forEach((el) => observer?.observe(el));
  });

  onUnmounted(() => {
    observer?.disconnect();
    observer = null;
  });
}
