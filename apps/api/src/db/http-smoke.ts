/**
 * HTTP 冒烟测试：不启动网络端口，直接调用 Hono 的 fetch。
 *
 *   DB_DRIVER=memory ADMIN_PASSWORD=test JWT_SECRET=secret \
 *     pnpm --filter @homepage/api exec tsx src/db/http-smoke.ts
 *
 * 覆盖：健康检查、未授权拦截、登录、带 token 的完整 CRUD、settings 回读。
 */
import app from "../index";
import type { Env } from "./client";

const env: Env = {
  CORS_ORIGIN: "http://localhost:5173",
  ADMIN_PASSWORD: "test-password",
  JWT_SECRET: "test-secret-at-least-32-characters-long",
  DB_DRIVER: "memory",
};

const results: string[] = [];
function check(name: string, ok: boolean, detail?: unknown) {
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) {
    console.error(`\nFAIL ${name}`, detail);
    process.exitCode = 1;
  }
}

async function call(path: string, init?: RequestInit) {
  const res = await app.fetch(new Request(`http://local/api${path}`, init), env);
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* 保留文本 */
  }
  return { status: res.status, body };
}

const json = (method: string, data: unknown, token?: string): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(data),
});

async function main() {
  const health = await call("/health");
  check("GET /health", health.status === 200 && (health.body as { ok: boolean }).ok === true, health);

  const denied = await call("/projects", json("POST", { name: "x", url: "https://example.com" }));
  check("POST /projects 无 token → 401", denied.status === 401, denied);

  const badLogin = await call("/auth/login", json("POST", { password: "wrong" }));
  check("登录密码错误 → 401", badLogin.status === 401, badLogin);

  const login = await call("/auth/login", json("POST", { password: "test-password" }));
  const token = (login.body as { token?: string }).token;
  check("登录成功返回 token", login.status === 200 && typeof token === "string", login);
  if (!token) return;

  const checkAuth = await call("/auth/check", { headers: { Authorization: `Bearer ${token}` } });
  check("GET /auth/check", checkAuth.status === 200, checkAuth);

  const created = await call(
    "/categories",
    json("POST", { name: "工具", nameEn: "Tools" }, token),
  );
  const categoryId = (created.body as { id?: string }).id;
  check("创建分类", created.status === 201 && typeof categoryId === "string", created);

  const project = await call(
    "/projects",
    json(
      "POST",
      {
        name: "主页",
        url: "https://example.com",
        tags: ["vue"],
        featured: true,
        categoryId,
      },
      token,
    ),
  );
  const projectId = (project.body as { id?: string }).id;
  const projectBody = project.body as { tags?: string[]; featured?: boolean; sort?: number };
  check("创建项目", project.status === 201 && typeof projectId === "string", project);
  check("项目 tags/featured 正确", projectBody.tags?.[0] === "vue" && projectBody.featured === true, project);
  check("新项目 sort 追加到末尾", projectBody.sort === 0, projectBody);

  const list = await call("/projects");
  check("GET /projects 公开可读", list.status === 200 && (list.body as unknown[]).length === 1, list);

  const patched = await call("/projects/" + projectId, json("PUT", { name: "改名" }, token));
  check("PUT /projects/:id 部分更新", (patched.body as { name?: string }).name === "改名", patched);

  const reorder = await call("/projects/reorder", json("PUT", { ids: [projectId] }, token));
  check("PUT /projects/reorder", reorder.status === 200, reorder);

  const settingsPut = await call(
    "/settings",
    json("PUT", { siteName: "阿柒主页", musicEnabled: false, typing: ["a"] }, token),
  );
  check("PUT /settings", settingsPut.status === 200, settingsPut);

  const settingsGet = await call("/settings");
  const s = settingsGet.body as { siteName?: string; musicEnabled?: boolean; typing?: string[] };
  check("GET /settings 类型保真", s.siteName === "阿柒主页" && s.musicEnabled === false && s.typing?.length === 1, s);

  const removedCategory = await call("/categories/" + categoryId, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  check("删除分类", removedCategory.status === 200, removedCategory);

  const afterClear = await call("/projects");
  const cleared = (afterClear.body as Array<{ categoryId: string | null }>)[0];
  check("删除分类后项目 categoryId 置空", cleared?.categoryId === null, cleared);

  const missing = await call("/projects/not-exist", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  check("删除不存在的项目 → 404", missing.status === 404, missing);

  console.log(results.join("\n"));
  console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
}

void main();
