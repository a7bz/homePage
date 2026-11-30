import { createApp } from "vue";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import { routes } from "./router";
import { i18n } from "./i18n";
import { loadSettings, loadTracks } from "./lib/settings";
import { watchFavicon } from "./lib/favicon";
import { applyUiStyle } from "./lib/uiStyle";
import "./style.css";

const router = createRouter({
  history: createWebHistory(),
  routes,
});

loadSettings();
loadTracks();
watchFavicon();
applyUiStyle();

createApp(App).use(router).use(VueQueryPlugin).use(i18n).mount("#app");
