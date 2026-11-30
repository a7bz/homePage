# 阿柒主页

个人主页：项目导航（分类分组）+ 社交链接，含一言、时钟/进度、天气、音乐播放器，支持后台动态编辑。

## 功能

- **载入动画**：首屏加载环
- **一言**：Hitokoto 随机句子，点击换一句
- **时钟 + 时光进度条**：实时时间、今日/今年进度
- **天气**：Open-Meteo（免费，无需 API Key），支持三种定位方式（浏览器精确定位 / IP 城市级 / 固定坐标），默认 IP 优先
- **音乐播放器**：APlayer，歌单通过环境变量配置
- **项目导航**：按分类分组，自动抓取站点 favicon
- **GitHub 贡献图**：点击首页头像查看近一年贡献热力图（含总数 / 活跃天数 / 单日最高 / 活跃率）
- **后台管理**：项目 / 分类 / 社交链接 / 音乐 / 站点设置 完整增删改 + 拖拽排序
- **站点设置**：站名、作者、头像、背景、天气坐标、打字文案、**备案号（ICP/公安）**、页脚文案
- **主题**：深色 / 浅色切换
- **国际化**：中文 / English
- **响应式**：移动端优先适配

## 技术栈

- **前端**：Vue 3 + Vite + Vue Router + TanStack Query + Tailwind CSS v4 + vue-i18n + APlayer
- **后端**：Hono（部署到 Cloudflare Workers）
- **数据库**：Cloudflare D1 + Drizzle ORM
- **共享**：`@homepage/shared`（Zod schema + TS 类型，前后端复用）
- **鉴权**：管理员密码换 JWT（HMAC-SHA256，WebCrypto 实现）

## 目录结构

```
apps/
  api/      # Hono API（Workers）
  web/      # Vue SPA
packages/
  shared/   # Zod schema + 共享类型
```

## 本地开发

```bash
pnpm install

# 1. 配置端口与 API 密钥
cp .env.example .env                                # 修改 WEB_PORT / API_PORT
cp apps/api/.dev.vars.example apps/api/.dev.vars   # 修改 ADMIN_PASSWORD / JWT_SECRET

# 2. 初始化本地 D1 数据库
pnpm db:migrate:local

# 3. 同时启动前后端（端口读取根目录 .env，已配置 /api 代理）
pnpm dev
```

打开 http://localhost:5173 ，后台在 `/admin`。

## 环境变量

根目录 `.env`（复制自 `.env.example`）：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `WEB_PORT` | `5173` | 前端 Vite 开发服务器端口 |
| `API_PORT` | `8787` | 后端 Wrangler 开发服务器端口 |
| `CORS_ORIGIN` | `http://localhost:${WEB_PORT}` | 后端允许的跨域来源（逗号分隔多个） |
| `VITE_SITE_NAME` | `無名の主页` | 站点标题（Pacifico 字体展示） |
| `VITE_SITE_AUTHOR` | `無名` | 作者名（页脚版权） |
| `VITE_SITE_DESC` | `一个默默无闻的主页` | 站点描述 |
| `VITE_AVATAR` | 空 | 头像图片地址；留空则用内置 SVG（首字母 + 渐变） |
| `VITE_COVER` | 空 | 全屏背景壁纸地址；留空则用内置 SVG 渐变背景 |
| `VITE_FAVICON` | 空 | 站点图标地址；留空则用默认圆形图标（首字母） |
| `VITE_WEATHER_SOURCE` | `ip` | 天气定位方式：`browser`（浏览器精确，需授权）/ `ip`（城市级）/ `config`（固定坐标） |
| `VITE_LOCATION` | `北京` | 天气城市名（定位失败时兜底） |
| `VITE_LATITUDE` | `39.9042` | 纬度（定位失败时兜底） |
| `VITE_LONGITUDE` | `116.4074` | 经度（定位失败时兜底） |
| `VITE_MUSIC_ENABLED` | `true` | 是否显示音乐播放器 |
| `VITE_MUSIC_AUTOPLAY` | `false` | 是否自动播放 |
| `VITE_MUSIC_VOLUME` | `0.6` | 默认音量 |
| `VITE_MUSIC_TRACKS` | 空 | 歌单：`名称,艺术家,音频URL,封面URL`，多首用 `|` 分隔 |
| `VITE_TYPING` | 见示例 | 首页打字文案，多句用 `|` 分隔 |
| `VITE_ICP` | 空 | ICP 备案号（留空不显示） |
| `VITE_ICP_URL` | 工信部 | 备案号链接 |
| `VITE_POLICE` | 空 | 公安备案号 |
| `VITE_POLICE_URL` | 空 | 公安备案链接 |
| `VITE_FOOTER_TEXT` | 空 | 自定义页脚文案（留空用默认版权） |
| `VITE_SITE_START` | 空 | 建站日期（`YYYY-MM-DD`，用于时光胶囊"本站已运行"行） |
| `VITE_GITHUB_USERNAME` | 空 | GitHub 用户名；填写后点击首页头像可查看贡献图 |
| `VITE_API_BASE` | `/api` | API 基址；前后端不同域时设为 Worker 地址（需包含 `/api`） |

前端还支持 `VITE_API_BASE` 覆盖 API 请求基址（默认 `/api`，走 Vite 代理；跨域时写成 `https://.../api`，末尾斜杠会被自动去掉）。

## 常用命令

| 命令 | 说明 |
|---|---|
| `pnpm dev` | 并行启动 api + web |
| `pnpm dev:web` | 仅启动前端 |
| `pnpm dev:api` | 仅启动后端 |
| `pnpm typecheck` | 全仓库类型检查 |
| `pnpm build` | 全仓库构建 |
| `pnpm db:generate` | 生成 Drizzle 迁移（**当前不要用**，见下方说明） |
| `pnpm db:migrate:local` | 应用迁移到本地 D1 |
| `pnpm db:migrate:remote` | 应用迁移到远程 D1 |
| `pnpm deploy:api` | 部署 API 到 Cloudflare Workers（等价于 `apps/api` 下的 `pnpm run deploy`） |
| `pnpm --filter @homepage/api test:db` | 数据层冒烟测试（无需数据库） |
| `pnpm --filter @homepage/api db:init:libsql` | 给 Turso / libSQL 建表 |
| `pnpm --filter @homepage/api db:init:postgres` | 给 Postgres 建表 |

## 数据库方案

后端不再绑定 D1，通过 `DB_DRIVER` 切换。四种驱动共用同一套 Repository 与路由：

| `DB_DRIVER` | 适用平台 | 需要的变量 | 说明 |
|---|---|---|---|
| `d1` | Cloudflare Workers | D1 绑定（wrangler.toml） | 默认优先；`wrangler d1 migrations apply` |
| `libsql` | Workers / Vercel / Netlify / Node | `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` | Turso 走 HTTP，Edge 可用；也可写 `file:./local.db` |
| `postgres` | Vercel / Netlify / Node | `DATABASE_URL` | Neon / Supabase / Railway；**Workers 不可用**（需要 TCP） |
| `memory` | 本地 / CI | 无 | 进程内存储，重启清空，适合先看效果 |

不设置 `DB_DRIVER` 时自动推断，顺序为：有 D1 绑定 → `TURSO_DATABASE_URL` → `DATABASE_URL` → `memory`。

```bash
# 例：本地零配置跑起来
cd apps/api && DB_DRIVER=memory pnpm dev:node

# 例：用 Neon
DATABASE_URL="postgres://..." pnpm --filter @homepage/api db:init:postgres
DATABASE_URL="postgres://..." pnpm --filter @homepage/api start

# 例：用 Turso
TURSO_DATABASE_URL="libsql://xxx.turso.io" TURSO_AUTH_TOKEN="..." \
  pnpm --filter @homepage/api db:init:libsql
```

`GET /api/health` 会返回当前使用的驱动，方便确认配置是否生效。

## 部署

### Cloudflare（Workers + Pages）

后端 Worker（D1）：

```bash
cd apps/api
pnpm exec wrangler login
pnpm exec wrangler d1 create homepage-db        # 把 database_id 填进 wrangler.toml
pnpm run deploy                                 # 不能直接写 pnpm deploy，原因见下方
pnpm exec wrangler secret put ADMIN_PASSWORD
pnpm exec wrangler secret put JWT_SECRET
```

建表（回到仓库根执行）：

```bash
pnpm db:migrate:remote
```

`GET /api/health` 返回 `{"ok":true,"driver":"d1"}` 说明 D1 绑定已生效。

前端 Pages：

- Build command：`pnpm --filter @homepage/web build`
- 输出目录：`apps/web/dist`
- 环境变量：`VITE_API_BASE=https://homepage-api.<子域>.workers.dev/api`（必须包含 `/api`，结尾不要带 `/`），以及需要的其它 `VITE_*`。根目录 `.env` 不进仓库，Pages 构建环境里要单独配置。
- `apps/web/public/_redirects` **不用改**：`/*  /index.html  200` 负责 SPA 回退；`/api/*` 那行只服务 Netlify。不要把它改成 Worker 地址——Pages 的 `_redirects` 只能代理站内相对路径，不能代理外部域名；Pages 前端通过 `VITE_API_BASE` 直连 Worker。
- 拿到 `https://<项目>.pages.dev` 后，把 `apps/api/wrangler.toml` 的 `CORS_ORIGIN` 改成该域名，再执行 `pnpm deploy:api`（或 `cd apps/api && pnpm run deploy`）一次。

> `CORS_ORIGIN` 多个来源用英文逗号分隔；不要写 `*`（代码会按逗号拆成数组，Hono 的数组模式是精确匹配）。
>
> `pnpm deploy` 是 pnpm 的内置命令，会报 `ERR_PNPM_NOTHING_TO_DEPLOY`；部署 API 用 `pnpm run deploy` 或根目录的 `pnpm deploy:api`。

### Vercel

仓库根已有 `vercel.json`（构建命令、输出目录、`/api/*` 转发、SPA 回退）。直接导入仓库即可，需要配置：

- 环境变量：`DATABASE_URL`（推荐 Neon）或 `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`，以及 `ADMIN_PASSWORD`、`JWT_SECRET`、`CORS_ORIGIN`
- 入口：根 `api/index.ts` → `apps/api/functions/api.ts`
- 前端与 API 同域，`VITE_API_BASE` 保持默认 `/api`

### Netlify

`netlify.toml` 已配好构建命令、发布目录与函数目录。环境变量同上（`DATABASE_URL` 或 Turso）。函数暴露为 `/.netlify/functions/api`，`_redirects` 负责把 `/api/*` 转发过去。

### 自托管（Docker / Railway / Render / VPS）

```bash
pnpm --filter @homepage/web build          # 静态产物
pnpm --filter @homepage/api start          # 起 API（默认 8787，PORT 可覆盖）
```

用 Nginx/Caddy 托管 `apps/web/dist` 并反代 `/api` 到 API 进程；或直接 `VITE_API_BASE` 指向 API 域名并配置 `CORS_ORIGIN`。

### 前后端不同域时

把 API 域名加入后端 `CORS_ORIGIN`（逗号分隔多个），并在前端设置 `VITE_API_BASE` 指向 API。

## 数据库结构

- `projects`：项目列表（名称、描述、链接、仓库、图标、标签、精选、所属分类、排序）
- `categories`：分类（名称、图标、排序）
- `social_links`：社交链接（名称、链接、图标、排序）
- `tracks`：音乐歌单（名称、艺术家、音频 URL、封面、排序）
- `settings`：站点设置（键值存储，如标题/作者/头像/背景/天气坐标/打字文案/音乐开关/备案号/GitHub 用户名）

> 站点信息与歌单优先读取数据库（后台「站点」「音乐」Tab 可编辑）；数据库为空时回退到 `.env` 中的 `VITE_*` 默认值。

迁移是手写 SQL、没有 drizzle journal，目前有两份，**改表结构要同时改**：

- `apps/api/drizzle/0000_init.sql` —— SQLite（D1 / libSQL），也是 `wrangler d1 migrations apply` 的迁移目录
- `apps/api/sql/0000_init.postgres.sql` —— Postgres

> Postgres 脚本必须放在 `sql/`，不能放 `drizzle/`：`wrangler d1 migrations apply` 会执行 `migrations_dir` 下**所有** `.sql` 文件，两份都放在 `drizzle/` 会同时被当成 D1 迁移执行。`drizzle.config.ts` 里 Postgres 的 `out` 也已指向 `sql/`。

同时还要改 `apps/api/src/db/map.ts` 的字段表（运行时列映射）与 `schema.ts` / `schema.postgres.ts`（工具链）。不要用 `pnpm db:generate`，它会重新生成重复的 `0000_*.sql`。

## 安全提示

- `ADMIN_PASSWORD` / `JWT_SECRET` 只通过 `wrangler secret` 设置，切勿提交。
- 本地开发用 `.dev.vars`（已在 `.gitignore` 中忽略）。
