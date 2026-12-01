# AGENTS.md

个人主页：Vue 3 SPA + Hono API（多运行时）+ 可切换数据库。pnpm workspace（`apps/web`、`apps/api`、`packages/shared`）。

## 环境准备

需要 **Node.js >= 22.12.0**（wrangler 4 的硬性要求；版本写在 `.nvmrc`，用 `nvm use` 即可）。

```bash
pnpm install
cp .env.example .env                                # 根 .env：端口 + VITE_* 默认值
cp apps/api/.dev.vars.example apps/api/.dev.vars   # ADMIN_PASSWORD / JWT_SECRET（已 gitignore）
pnpm db:migrate:local                              # 不跑这步本地 D1 没有表
pnpm dev                                           # 并行启动 api + web
```

缺少 `.dev.vars` 时 API 能启动，但登录永远 401。缺少本地迁移时，读接口会报表不存在。

**零数据库起步**：把 `apps/api/.dev.vars` 里的数据库变量全部留空，API 会用 `memory` 驱动（进程内、重启清空），不用跑迁移也能登录和编辑。

## 命令与验证

- `pnpm typecheck` 是唯一真正的检查。`pnpm lint` 只是它的别名；没有 ESLint/Prettier。
- `pnpm --filter @homepage/api test:db` 跑数据层三组冒烟测试（内存仓库 / 真实 SQL / HTTP 全链路），不需要任何数据库。
- 单包检查：`pnpm --filter @homepage/web typecheck`、`pnpm --filter @homepage/api typecheck`。
- `pnpm build`：web 执行 `vue-tsc --noEmit && vite build`；api 是 `wrangler deploy --dry-run`（能发现配置/代码错误，但不会真的部署）。
- `pnpm run deploy`（在 `apps/api`）或根目录 `pnpm deploy:api` 才会真正部署 Worker。**不能写 `pnpm deploy`**：那是 pnpm 的内置命令，会报 `ERR_PNPM_NOTHING_TO_DEPLOY`。
- 端口来自根 `.env` 的 `WEB_PORT`/`API_PORT`；`apps/api/scripts/dev.mjs` 手工解析该文件，并以 wrangler `--var` 方式注入 `CORS_ORIGIN`。

## 架构要点

- `packages/shared/src/index.ts` 直接以 TS 源码导出 Zod schema 与类型（无构建步骤）。API 用 `*InputSchema.safeParse` 校验所有请求体；前端 HTTP 请求统一走 `apps/web/src/lib/api.ts`（token 取自 `localStorage.token`）。
- Hono 设置了 `basePath("/api")`；Vite 把 `/api` 代理到 `http://localhost:${API_PORT}`。生产环境用 `VITE_API_BASE` 覆盖。
- **数据层已与 D1 解耦**：`apps/api/src/db/` 下的 `types.ts`（Repository 接口）、`sql-repo.ts`（通用 CRUD，手写参数化 SQL）、`map.ts`（列名映射与类型转换）、`drivers/`（各驱动）。路由只调用 `getRepository(c.env)`，**不要**在路由里直接写 SQL 或引用 drizzle。
- 驱动由 `DB_DRIVER` 指定（`d1` / `libsql` / `postgres` / `memory`）；未指定时按连接信息自动推断（D1 绑定 → `libsql` 变量 → `DATABASE_URL` → `memory`）。
- **`postgres` 依赖不进 Worker 产物**：它依赖 TCP，由 Node/Vercel/Netlify 入口调用 `registerPostgresDriver()` 注入。Workers 上只能用 D1 或 Turso。
- `requireAuth`（`src/lib/auth.ts`）是手写 HMAC JWT（WebCrypto），用 `JWT_SECRET` 校验。不要改用 `node:crypto`。
- 配置读取统一走 `readEnv(env, KEY)`：先看 Workers 绑定，再回退 `process.env`。新增配置项时用它，别直接读 `c.env.X`。
- `apps/web/src/lib/settings.ts` 是模块级 reactive store，在 `main.ts` 里加载一次。数据库设置优先于 env，但空值/缺值会回退到 `VITE_*` 默认值（`pick()`），所以在 `/admin` 里清空字段并不能真正清空——要删掉该行或改 env 兜底值。站点文案分中英两份：`siteName`/`author`/`description`/`location`/`typing`/`footerText` 存中文，`*En` 后缀存英文，`rawSettings` 保存原始两份值，`settings` 是按当前语言解析后的生效值（英文为空时回落中文；英文仍是内置默认值、但中文被自定义时也跟随中文），切换语言时 `applySettings()` 会重新解析，并同步 `document.title` / description。
- 站点数据（projects/categories/socials/tracks/settings）由前端拉取；只有 `/admin` 需要鉴权。首页数据用 TanStack Query。项目/分类/友链额外有 `nameEn`、`descriptionEn` / `labelEn` 字段：后台编辑原始两份值，展示页统一经 `useSiteData()`（内部用 `lib/localized.ts` 的 `localized()`）按当前语言解析，英文为空时回落中文；`HomeClassic`、`HeroSection`、`SocialLinks` 也走同一份数据源。
- 样式是 Tailwind CSS v4 beta，设计 token 定义在 `apps/web/src/style.css` 的 `@theme`（`bg-fg`、`text-muted`、`bg-glass` 等）。浅色模式靠 `:root.light` 类 + CSS 变量，**不要**用 `dark:` 变体。主题由 `index.html` 的内联脚本在首屏前应用，需与 `localStorage.theme` 保持一致。
- 界面风格由访客偏好 `prefs.uiStyle`（localStorage `prefs`）决定，并写到 `<html data-ui>`。**每种风格都有独立的布局组件**（`views/Home{Neon,Classic,Minimal,Terminal,Sunset}.vue`），不是同一套模板换皮：`views/HomeView.vue` 按 `prefs.uiStyle` 用 `v-if` 挂载对应布局。`style.css` 末尾的 `[data-ui]` 皮肤块只负责配色与全局外观微调。新增风格需同步：`lib/prefs.ts`（`uiStyleIds` 类型/默认值）、`lib/uiStyle.ts`（元数据/色板）、`views/HomeView.vue`（路由）、新建 `views/Home<Style>.vue`、`style.css` 皮肤块、`composables/useSiteData.ts`（共享数据源）和两份 locale。
- 展示页共享数据统一走 `composables/useSiteData.ts`（TanStack Query 缓存 projects/categories/socials，各布局共用同一份缓存）；时光胶囊的 i18n key 映射在 `composables/useTimeCapsule.ts` 的 `capsuleNameKey` / `capsuleUnitKey`。
- 界面文案在 `apps/web/src/locales/{zh,en}.ts`；新增文案必须两个文件都加（`fallbackLocale: "en"`）。

## 部署入口

| 平台 | 入口 | 数据库 |
|---|---|---|
| Cloudflare Workers | `apps/api/src/index.ts`（`export default app`） | D1，或 Turso（libSQL） |
| Node / Railway / Render / Docker | `apps/api/src/node.ts`（`pnpm start`） | 全部四种 |
| Vercel | 根 `api/index.ts` | Postgres / libSQL（**D1 不可用**） |
| Netlify | `apps/api/functions/api.ts` | Postgres / libSQL（**D1 不可用**） |

Vercel / Netlify 的入口都会调用 `normalizeRequest()`（`src/lib/platform.ts`）把平台改写过的路径还原成 `/api/...`；改路由前缀时两处要一起看。

## 坑点

- 迁移是手写 SQL、**没有 `drizzle/meta/` journal**。SQLite 迁移在 `apps/api/drizzle/0000_init.sql`（`wrangler.toml` 的 `migrations_dir`），Postgres 建表脚本在 `apps/api/sql/0000_init.postgres.sql`。**Postgres 脚本不能放 `drizzle/`**：`wrangler d1 migrations apply` 会执行该目录下所有 `.sql`。改 `schema.ts` 时两份都要同步改，不要新增编号迁移。注意 `pnpm db:generate` 会按 schema 重新生成重复文件，不要用它。
- `apps/api/src/db/schema.ts` 与 `schema.postgres.ts` 只服务 drizzle-kit 工具链；运行时列映射在 `src/db/map.ts`。**改表结构要同时改 map.ts 的字段表**，否则字段会被静默丢弃。
- SQLite 用 0/1 存布尔、TEXT 存 JSON 数组；Postgres 用原生 `boolean`、TEXT 存 JSON。`toParam` / `fromColumn` 负责这层差异，不要在路由里手动转换。
- `wrangler.toml` 的 `database_id` 必须是真实 D1 id（`wrangler d1 create homepage-db` 的输出）；`build` 不校验它，真实 `deploy`/远程迁移才会失败。`binding` 必须保持 `DB`。
- 开启了 `verbatimModuleSyntax` 与 `noUnusedLocals/Parameters`：类型导入必须用 `import type`，也不要留未使用的变量。
- `apps/web/public/images/background{1..10}.jpg` 是本地壁纸，由 `CoverBackground.vue` 随机挑选；字体在 `public/font/`。`doc/` 已被 gitignore。
- `apps/web/public/_redirects` 按行顺序匹配（先 `/api/*`，最后 `/*`）。`/api/*` 那行只服务 Netlify；Cloudflare Pages 的 `_redirects` 只能代理站内相对路径，**不能**把它改成 Worker 地址。Pages 部署时前端通过 `VITE_API_BASE` 直连 Worker，SPA 回退由 `/* /index.html 200` 负责。
- 天气、一言、GitHub 贡献图都由浏览器直接请求第三方 API（`useWeather.ts`、`useHitokoto.ts`、`useGithubContributions.ts`）；离线时失败属正常，已有兜底。一言（hitokoto）只有中文语料，`useHitokoto.ts` 在 `en` 语言下会改请求 DummyJSON 的英文名言接口。
