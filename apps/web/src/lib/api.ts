import type {
  Category,
  CategoryInput,
  Project,
  ProjectInput,
  Settings,
  SettingsInput,
  SocialLink,
  SocialLinkInput,
  Track,
  TrackInput,
} from "@homepage/shared";

/** API 基址：默认 /api（本地走 Vite 代理）；跨域部署时由 VITE_API_BASE 覆盖，末尾斜杠会被去掉。 */
const BASE = (import.meta.env.VITE_API_BASE || "/api").replace(/\/+$/, "");

/** 带 HTTP 状态码的请求错误，便于 UI 区分 401 / 校验失败。 */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let unauthorizedHandler: (() => void) | null = null;

/** 注册全局 401 回调（后台用于清理过期 token），返回取消注册函数。 */
export function onUnauthorized(handler: (() => void) | null) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function authHeader(): Record<string, string> {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** 后端校验错误可能是字符串，也可能是 zod flatten 对象，统一转成可读文案。 */
function readError(body: unknown, status: number): string {
  const error = (body as { error?: unknown } | null)?.error;
  if (typeof error === "string" && error) return error;
  if (error && typeof error === "object") {
    const flat = error as { formErrors?: string[]; fieldErrors?: Record<string, string[] | undefined> };
    const firstField = Object.values(flat.fieldErrors ?? {}).flat().find(Boolean);
    if (firstField) return firstField;
    if (flat.formErrors?.length) return flat.formErrors[0];
  }
  return `Request failed: ${status}`;
}

/**
 * 请求超时时间。
 *
 * 没有超时的话，Worker 冷启动 / 代理抖动 / 移动网络丢包时 fetch 会一直 pending，
 * TanStack Query 认为请求还没结束，既不会重试也不会进入 error，页面只能刷新恢复。
 * 超时后抛错，交给 query 的重试与错误 UI 处理。
 */
const REQUEST_TIMEOUT_MS = 12_000;

/** 合并调用方传入的 signal 与超时 signal。 */
function withTimeout(signal?: AbortSignal | null): AbortSignal {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      signal: withTimeout(init?.signal),
      headers: {
        "Content-Type": "application/json",
        ...authHeader(),
        ...(init?.headers ?? {}),
      },
    });
  } catch (err) {
    // 超时 / 网络中断：统一成 ApiError，方便 UI 区分并触发重试。
    const timedOut = err instanceof DOMException && err.name === "TimeoutError";
    throw new ApiError(timedOut ? "Request timed out, please retry" : "Network error, please retry", 0);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== "/auth/login") unauthorizedHandler?.();
    throw new ApiError(readError(body, res.status), res.status);
  }
  // 反向代理 / SPA 回退可能返回 HTML，这里给出可读错误而不是 JSON 解析异常。
  return res.json().catch(() => {
    throw new ApiError("Unexpected response, check the API base URL", res.status);
  }) as Promise<T>;
}

export const api = {
  login: (password: string) =>
    request<{ token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),

  /** 校验本地 token 是否仍有效 */
  checkAuth: () => request<{ ok: boolean }>("/auth/check"),

  listProjects: () => request<Project[]>("/projects"),
  createProject: (data: ProjectInput) =>
    request<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
  updateProject: (id: string, data: Partial<ProjectInput>) =>
    request<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProject: (id: string) =>
    request<{ ok: boolean }>(`/projects/${id}`, { method: "DELETE" }),
  reorderProjects: (ids: string[]) =>
    request<{ ok: boolean }>("/projects/reorder", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),

  listCategories: () => request<Category[]>("/categories"),
  createCategory: (data: CategoryInput) =>
    request<Category>("/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id: string, data: Partial<CategoryInput>) =>
    request<Category>(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    request<{ ok: boolean }>(`/categories/${id}`, { method: "DELETE" }),
  reorderCategories: (ids: string[]) =>
    request<{ ok: boolean }>("/categories/reorder", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),

  listSocials: () => request<SocialLink[]>("/socials"),
  createSocial: (data: SocialLinkInput) =>
    request<SocialLink>("/socials", { method: "POST", body: JSON.stringify(data) }),
  updateSocial: (id: string, data: Partial<SocialLinkInput>) =>
    request<SocialLink>(`/socials/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSocial: (id: string) =>
    request<{ ok: boolean }>(`/socials/${id}`, { method: "DELETE" }),

  listTracks: () => request<Track[]>("/tracks"),
  createTrack: (data: TrackInput) =>
    request<Track>("/tracks", { method: "POST", body: JSON.stringify(data) }),
  updateTrack: (id: string, data: Partial<TrackInput>) =>
    request<Track>(`/tracks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTrack: (id: string) =>
    request<{ ok: boolean }>(`/tracks/${id}`, { method: "DELETE" }),
  reorderTracks: (ids: string[]) =>
    request<{ ok: boolean }>("/tracks/reorder", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),

  getSettings: () => request<Partial<Settings>>("/settings"),
  updateSettings: (data: SettingsInput) =>
    request<{ ok: boolean }>("/settings", { method: "PUT", body: JSON.stringify(data) }),
};
