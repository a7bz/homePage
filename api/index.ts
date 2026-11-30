/**
 * Vercel Serverless Function 入口。
 *
 * Vercel 只认仓库根 `api/` 目录，但这个文件**不直接 import 任何外部包**：
 * 它只是 re-export `apps/api/functions/api.ts`，这样打包器从那个目录开始解析
 * `postgres` 等依赖（根目录没有 node_modules，直接在这里 import 会解析失败）。
 *
 * 路由：`vercel.json` 把 `/api/(.*)` 转发到本函数。
 */
export { default, config } from "../apps/api/functions/api";
