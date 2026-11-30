/**
 * 平台前缀归一化。
 *
 * Hono 应用挂在 `basePath("/api")`，但 serverless 平台转发请求时会改写路径：
 * - Vercel：`/api/(.*)` → `/api/index`，函数可能看到 `/api/index/projects`
 * - Netlify：`/api/*` → `/.netlify/functions/api/:splat`
 *
 * 这里把这两种前缀还原成 `/api/...`，让路由在任何平台上表现一致。
 */
const PREFIXES = ["/api/index", "/.netlify/functions/api"];

export function normalizeRequest(request: Request): Request {
  const url = new URL(request.url);
  const path = url.pathname;

  for (const prefix of PREFIXES) {
    if (path !== prefix && !path.startsWith(`${prefix}/`)) continue;
    const rest = path.slice(prefix.length);
    url.pathname = `/api${rest}`;
    return new Request(url.toString(), request);
  }

  return request;
}
