import { onMounted, onUnmounted } from "vue";

/**
 * 滚动进场：为带 `data-reveal` 的元素在进入视口时添加 `.is-visible`。
 *
 * 除了挂载时已有的元素，还会用 MutationObserver 监听后续插入的节点
 * （例如接口返回后才渲染出来的项目卡片 / GitHub 面板），
 * 否则这些元素会一直停在 `opacity: 0`。
 */
export function useReveal(root?: () => HTMLElement | null) {
  let observer: IntersectionObserver | null = null;
  let mutations: MutationObserver | null = null;

  const scope = () => root?.() ?? document.body;

  const observe = (el: Element) => {
    if (!(el instanceof HTMLElement)) return;
    if (!el.matches("[data-reveal]") || el.classList.contains("is-visible")) return;
    observer?.observe(el);
  };

  const collect = () => {
    const host = scope();
    observe(host);
    host.querySelectorAll("[data-reveal]").forEach(observe);
  };

  onMounted(() => {
    const host = scope();

    if (typeof IntersectionObserver === "undefined") {
      host.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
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
      /* threshold 用 0：区块高度可能大于视口，用百分比阈值会导致长列表永远不进场 */
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );

    collect();

    /* 数据异步渲染出来的节点也要纳入观察 */
    mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          observe(node);
          node.querySelectorAll("[data-reveal]").forEach(observe);
        });
      }
    });
    mutations.observe(host, { childList: true, subtree: true });
  });

  onUnmounted(() => {
    observer?.disconnect();
    mutations?.disconnect();
    observer = null;
    mutations = null;
  });
}
