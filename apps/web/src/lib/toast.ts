import { ref } from "vue";

export type ToastKind = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

export const toasts = ref<ToastItem[]>([]);

let seq = 0;

export function dismissToast(id: number) {
  toasts.value = toasts.value.filter((item) => item.id !== id);
}

export function pushToast(message: string, kind: ToastKind = "success", timeout = 2800) {
  const id = ++seq;
  toasts.value = [...toasts.value, { id, kind, message }];
  if (timeout > 0) {
    setTimeout(() => dismissToast(id), timeout);
  }
  return id;
}
