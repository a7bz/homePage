import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, "../../", "");
  const webPort = Number(rootEnv.WEB_PORT || 5173);
  const apiPort = Number(rootEnv.API_PORT || 8787);

  return {
    plugins: [vue(), tailwindcss()],
    envDir: "../../",
    server: {
      port: webPort,
      proxy: {
        "/api": {
          target: `http://localhost:${apiPort}`,
          changeOrigin: true,
        },
      },
    },
  };
});
