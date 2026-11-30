import { ref } from "vue";

/** 极简拖拽排序状态，配合原生 HTML5 drag 事件使用。 */
export function useSortable() {
  const dragId = ref<string | null>(null);

  function start(id: string) {
    dragId.value = id;
  }

  function end() {
    dragId.value = null;
  }

  /** 返回重排后的 id 顺序；无效拖拽返回 null。 */
  function reorder(list: { id: string }[], targetId: string): string[] | null {
    const from = list.findIndex((item) => item.id === dragId.value);
    const to = list.findIndex((item) => item.id === targetId);
    dragId.value = null;
    if (from < 0 || to < 0 || from === to) return null;
    const next = list.slice();
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next.map((item) => item.id);
  }

  return { dragId, start, end, reorder };
}

/** 把某一项上移 / 下移一格，返回新的 id 顺序。 */
export function moveBy(list: { id: string }[], id: string, delta: -1 | 1): string[] | null {
  const index = list.findIndex((item) => item.id === id);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= list.length) return null;
  const next = list.slice();
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next.map((item) => item.id);
}
