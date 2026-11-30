import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootEnv = resolve(__dirname, "../../../.env");

function loadEnv(file) {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const idx = line.indexOf("=");
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
      }),
  );
}

const env = { ...loadEnv(rootEnv), ...process.env };
const apiPort = env.API_PORT || "8787";
const webPort = env.WEB_PORT || "5173";
const corsOrigin = env.CORS_ORIGIN || `http://localhost:${webPort}`;

const args = [
  "wrangler",
  "dev",
  "--port",
  apiPort,
  "--var",
  `CORS_ORIGIN:${corsOrigin}`,
];

const child = spawn("pnpm", ["exec", ...args], {
  stdio: "inherit",
  shell: true,
  cwd: resolve(__dirname, ".."),
});

child.on("exit", (code) => process.exit(code ?? 0));
