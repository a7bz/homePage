import type { RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  { path: "/", name: "home", component: () => import("./views/HomeView.vue") },
  { path: "/admin", name: "admin", component: () => import("./views/AdminView.vue") },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];
