<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { ApiError, api, onUnauthorized } from "../lib/api";
import { pushToast } from "../lib/toast";
import { settings, DEFAULT_FAVICON } from "../lib/settings";
import { resolveMediaUrl } from "../lib/media";
import AppIcon from "../components/AppIcon.vue";
import TopControls from "../components/TopControls.vue";
import LanguageToggle from "../components/LanguageToggle.vue";
import { toggleTheme, theme } from "../composables/useTheme";
import ToastHost from "../components/admin/ToastHost.vue";
import ProjectsPanel from "../components/admin/ProjectsPanel.vue";
import CategoriesPanel from "../components/admin/CategoriesPanel.vue";
import SocialsPanel from "../components/admin/SocialsPanel.vue";
import TracksPanel from "../components/admin/TracksPanel.vue";
import SettingsPanel from "../components/admin/SettingsPanel.vue";

const { t } = useI18n();
const queryClient = useQueryClient();

/* ---------- 登录态 ---------- */
const token = ref(localStorage.getItem("token") ?? "");
const isAuthed = computed(() => Boolean(token.value));

const password = ref("");
const showPassword = ref(false);
const loginError = ref("");
const loggingIn = ref(false);

async function login() {
  if (!password.value) return;
  loginError.value = "";
  loggingIn.value = true;
  try {
    const { token: next } = await api.login(password.value);
    token.value = next;
    localStorage.setItem("token", next);
    password.value = "";
    pushToast(t("admin.welcomeBack"));
  } catch (e) {
    loginError.value = e instanceof ApiError && e.status === 401 ? t("admin.loginFailed") : (e as Error).message;
  } finally {
    loggingIn.value = false;
  }
}

function logout() {
  token.value = "";
  localStorage.removeItem("token");
  queryClient.clear();
  pushToast(t("admin.loggedOut"), "info");
}

onUnauthorized(() => {
  if (!token.value) return;
  token.value = "";
  localStorage.removeItem("token");
  queryClient.clear();
  pushToast(t("admin.sessionExpired"), "error");
});

onBeforeUnmount(() => onUnauthorized(null));

onMounted(() => {
  if (token.value) {
    // 用一次轻量请求验证 token 是否仍有效，过期则自动登出
    api.checkAuth().catch(() => undefined);
  }
});

/* ---------- 导航 ---------- */
type TabKey = "overview" | "projects" | "categories" | "socials" | "tracks" | "site";

const tab = ref<TabKey>("overview");
const navOpen = ref(false);

const { data: projects } = useQuery({
  queryKey: ["projects"],
  queryFn: api.listProjects,
  enabled: isAuthed,
});
const { data: socials } = useQuery({
  queryKey: ["socials"],
  queryFn: api.listSocials,
  enabled: isAuthed,
});
const { data: categories } = useQuery({
  queryKey: ["categories"],
  queryFn: api.listCategories,
  enabled: isAuthed,
});
const { data: tracks } = useQuery({
  queryKey: ["tracks"],
  queryFn: api.listTracks,
  enabled: isAuthed,
});

const nav = computed(() => [
  { key: "overview" as const, label: t("admin.tabs.overview"), icon: "grid" },
  { key: "projects" as const, label: t("admin.tabs.projects"), icon: "link", count: projects.value?.length },
  { key: "categories" as const, label: t("admin.tabs.categories"), icon: "folder", count: categories.value?.length },
  { key: "socials" as const, label: t("admin.tabs.socials"), icon: "github", count: socials.value?.length },
  { key: "tracks" as const, label: t("admin.tabs.tracks"), icon: "music", count: tracks.value?.length },
  { key: "site" as const, label: t("admin.tabs.site"), icon: "settings" },
]);

const currentLabel = computed(
  () => nav.value.find((item) => item.key === tab.value)?.label ?? t("admin.title"),
);

function go(key: TabKey) {
  tab.value = key;
  navOpen.value = false;
}

watch(isAuthed, (authed) => {
  if (!authed) tab.value = "overview";
});

const featuredCount = computed(() => (projects.value ?? []).filter((p) => p.featured).length);
const uncategorizedCount = computed(() => (projects.value ?? []).filter((p) => !p.categoryId).length);

const stats = computed(() => [
  { key: "projects", label: t("admin.tabs.projects"), value: projects.value?.length ?? 0, icon: "link", hint: t("admin.statFeatured", { count: featuredCount.value }) },
  { key: "categories", label: t("admin.tabs.categories"), value: categories.value?.length ?? 0, icon: "folder", hint: t("admin.statUncategorized", { count: uncategorizedCount.value }) },
  { key: "socials", label: t("admin.tabs.socials"), value: socials.value?.length ?? 0, icon: "github", hint: t("admin.statSocials") },
  { key: "tracks", label: t("admin.tabs.tracks"), value: tracks.value?.length ?? 0, icon: "music", hint: t("admin.statTracks") },
]);

const siteTitle = computed(() => settings.siteName || t("admin.title"));

/** 品牌位图标：优先站点图标，其次内置 logo */
const brandIcon = computed(
  () => resolveMediaUrl(settings.favicon) || resolveMediaUrl(settings.avatar) || DEFAULT_FAVICON,
);
</script>

<template>
  <div class="admin-scope relative min-h-[100svh]">
    <div class="admin-glow" />

    <ToastHost />

    <template v-if="!isAuthed">
      <TopControls solid />
      <div class="relative z-10 flex min-h-[100svh] items-center justify-center px-5 py-24">
        <div class="w-full max-w-sm">
          <div class="mb-6 flex flex-col items-center text-center">
            <span class="admin-brand-badge !h-12 !w-12 !text-lg">
              <img :src="brandIcon" :alt="siteTitle" />
            </span>
            <h1 class="mt-3 text-xl font-bold tracking-tight text-fg">{{ t("admin.login") }}</h1>
            <p class="mt-1 text-xs text-faint">{{ siteTitle }}</p>
          </div>

          <form class="admin-card space-y-4 p-6" @submit.prevent="login">
            <label class="field">
              <span class="label">{{ t("admin.password") }}</span>
              <div class="relative">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  class="input !pr-10"
                  :placeholder="t('admin.passwordPlaceholder')"
                  autocomplete="current-password"
                  autofocus
                />
                <button
                  type="button"
                  class="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-faint hover:text-fg"
                  :aria-label="showPassword ? t('admin.hidePassword') : t('admin.showPassword')"
                  @click="showPassword = !showPassword"
                >
                  <AppIcon :name="showPassword ? 'eyeOff' : 'eye'" class="h-4 w-4" />
                </button>
              </div>
            </label>

            <p v-if="loginError" class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{{ loginError }}</p>

            <button class="btn btn-primary w-full !py-2.5" type="submit" :disabled="loggingIn || !password">
              {{ loggingIn ? t("admin.signingIn") : t("admin.submit") }}
            </button>
          </form>

          <div class="mt-5 flex items-center justify-center gap-3 text-xs">
            <RouterLink to="/" class="text-faint transition hover:text-fg">{{ t("admin.home") }}</RouterLink>
            <span class="text-faint/40">·</span>
            <span class="text-faint">{{ t("admin.loginTip") }}</span>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <!-- 移动端顶栏 -->
      <div class="admin-mobilebar">
        <button type="button" class="icon-btn !h-8 !w-8" :aria-label="t('admin.menu')" @click="navOpen = true">
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 5h18v2H3V5Zm0 6h18v2H3v-2Zm0 6h18v2H3v-2Z" />
          </svg>
        </button>
        <span class="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{{ currentLabel }}</span>
        <button
          type="button"
          class="icon-btn !h-8 !w-8"
          :aria-label="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
          @click="toggleTheme"
        >
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" class="h-3.5 w-3.5" />
        </button>
        <RouterLink to="/" class="icon-btn !h-8 !w-8" :aria-label="t('admin.home')">
          <AppIcon name="home" class="h-3.5 w-3.5" />
        </RouterLink>
        <button type="button" class="icon-btn !h-8 !w-8" :aria-label="t('admin.logout')" @click="logout">
          <AppIcon name="logout" class="h-3.5 w-3.5" />
        </button>
      </div>

      <Transition name="fade">
        <div v-if="navOpen" class="admin-nav-backdrop" @click="navOpen = false" />
      </Transition>

      <div class="admin-shell">
        <!-- 侧栏 -->
        <aside class="admin-sidebar" :class="{ open: navOpen }">
          <RouterLink to="/" class="admin-brand">
            <span class="admin-brand-badge">
              <img :src="brandIcon" :alt="siteTitle" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-fg">{{ siteTitle }}</span>
              <span class="block text-[0.68rem] text-faint">{{ t("admin.title") }}</span>
            </span>
          </RouterLink>

          <nav class="admin-nav">
            <button
              v-for="item in nav"
              :key="item.key"
              type="button"
              class="admin-nav-item"
              :class="{ active: tab === item.key }"
              @click="go(item.key)"
            >
              <AppIcon :name="item.icon" class="admin-nav-icon" />
              <span class="truncate">{{ item.label }}</span>
              <span v-if="item.count" class="admin-nav-count">{{ item.count }}</span>
            </button>
          </nav>

          <div class="mt-auto space-y-2 pt-4">
            <div class="flex items-center justify-between gap-2 px-1">
              <LanguageToggle solid />
              <button
                type="button"
                class="icon-btn !h-8 !w-8"
                :aria-label="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
                @click="toggleTheme"
              >
                <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" class="h-3.5 w-3.5" />
              </button>
            </div>
            <div class="flex items-center gap-2 px-1">
              <RouterLink to="/" class="btn btn-outline btn-sm flex-1">
                <AppIcon name="home" class="h-3.5 w-3.5" />
                {{ t("admin.home") }}
              </RouterLink>
              <button type="button" class="btn btn-ghost btn-sm" :title="t('admin.logout')" @click="logout">
                <AppIcon name="logout" class="h-3.5 w-3.5" />
              </button>
            </div>
            <p class="px-1 text-[0.65rem] leading-relaxed text-faint">{{ t("admin.sidebarTip") }}</p>
          </div>
        </aside>

        <!-- 主区 -->
        <main class="admin-main">
          <header class="admin-topbar">
            <div class="min-w-0">
              <p class="admin-eyebrow">{{ t("admin.title") }}</p>
              <h1 class="admin-title">{{ currentLabel }}</h1>
              <p class="admin-subtitle">
                {{ tab === "overview" ? t("admin.overviewDesc") : t(`admin.desc.${tab}`) }}
              </p>
            </div>

            <div class="admin-topbar-actions">
              <RouterLink to="/" class="btn btn-outline btn-sm hidden sm:inline-flex">
                <AppIcon name="external" class="h-3.5 w-3.5" />
                {{ t("admin.viewSite") }}
              </RouterLink>
              <button type="button" class="btn btn-ghost btn-sm" @click="logout">
                <AppIcon name="logout" class="h-3.5 w-3.5" />
                {{ t("admin.logout") }}
              </button>
            </div>
          </header>

          <!-- 概览 -->
          <div v-if="tab === 'overview'" class="space-y-4">
            <div class="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
              <button
                v-for="stat in stats"
                :key="stat.key"
                type="button"
                class="admin-card group flex items-center gap-2.5 p-3.5 text-left transition hover:border-glass-border hover:bg-glass-strong sm:gap-3 sm:p-4"
                @click="go(stat.key as TabKey)"
              >
                <span class="icon-tile hidden h-10 w-10 shrink-0 sm:grid">
                  <AppIcon :name="stat.icon" class="h-4 w-4 text-fg" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block text-2xl font-bold leading-none tracking-tight text-fg">{{ stat.value }}</span>
                  <span class="mt-1 block truncate text-xs text-muted">{{ stat.label }}</span>
                  <span class="mt-0.5 hidden truncate text-[0.66rem] text-faint sm:block">{{ stat.hint }}</span>
                </span>
                <AppIcon name="external" class="hidden h-3.5 w-3.5 shrink-0 text-faint transition group-hover:text-fg sm:block" />
              </button>
            </div>

            <div class="grid gap-4 lg:grid-cols-2">
              <section class="admin-card p-5">
                <div class="admin-section-head">
                  <div>
                    <h2 class="admin-section-title">{{ t("admin.quickStart") }}</h2>
                    <p class="admin-section-desc">{{ t("admin.quickStartDesc") }}</p>
                  </div>
                </div>
                <div class="space-y-2">
                  <button
                    v-for="item in [
                      { key: 'projects' as const, icon: 'plus', label: t('admin.quickProject') },
                      { key: 'categories' as const, icon: 'folder', label: t('admin.quickCategory') },
                      { key: 'site' as const, icon: 'settings', label: t('admin.quickSite') },
                      { key: 'socials' as const, icon: 'github', label: t('admin.quickSocial') },
                    ]"
                    :key="item.key"
                    type="button"
                    class="admin-nav-item !border-glass-border !bg-glass"
                    @click="go(item.key)"
                  >
                    <AppIcon :name="item.icon" class="admin-nav-icon" />
                    <span class="flex-1">{{ item.label }}</span>
                    <AppIcon name="external" class="h-3 w-3 text-faint" />
                  </button>
                </div>
              </section>

              <section class="admin-card p-5">
                <div class="admin-section-head">
                  <div>
                    <h2 class="admin-section-title">{{ t("admin.recentProjects") }}</h2>
                    <p class="admin-section-desc">{{ t("admin.recentProjectsDesc") }}</p>
                  </div>
                </div>

                <div v-if="!projects?.length" class="admin-empty !py-8">
                  <p class="text-sm">{{ t("admin.emptyProjects") }}</p>
                </div>

                <ul v-else class="space-y-1.5">
                  <li v-for="p in (projects ?? []).slice(0, 5)" :key="p.id" class="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
                    <span class="icon-tile h-7 w-7 shrink-0">
                      <AppIcon name="link" class="h-3 w-3 text-fg" />
                    </span>
                    <span class="min-w-0 flex-1 truncate text-xs text-fg">{{ p.name }}</span>
                    <AppIcon v-if="p.featured" name="star" class="h-3 w-3 shrink-0 text-accent" />
                  </li>
                </ul>
              </section>
            </div>

            <section class="admin-card p-5">
              <div class="admin-section-head">
                <span class="icon-tile h-8 w-8 shrink-0">
                  <AppIcon name="quote" class="h-4 w-4 text-fg" />
                </span>
                <div>
                  <h2 class="admin-section-title">{{ t("admin.shortcuts") }}</h2>
                  <p class="admin-section-desc">{{ t("admin.shortcutsDesc") }}</p>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-outline btn-sm" @click="go('projects')">
                  {{ t("admin.tabs.projects") }}
                </button>
                <button type="button" class="btn btn-outline btn-sm" @click="go('categories')">
                  {{ t("admin.tabs.categories") }}
                </button>
                <button type="button" class="btn btn-outline btn-sm" @click="go('socials')">
                  {{ t("admin.tabs.socials") }}
                </button>
                <button type="button" class="btn btn-outline btn-sm" @click="go('tracks')">
                  {{ t("admin.tabs.tracks") }}
                </button>
                <button type="button" class="btn btn-outline btn-sm" @click="go('site')">
                  {{ t("admin.tabs.site") }}
                </button>
              </div>
            </section>
          </div>

          <ProjectsPanel v-else-if="tab === 'projects'" />
          <CategoriesPanel v-else-if="tab === 'categories'" />
          <SocialsPanel v-else-if="tab === 'socials'" />
          <TracksPanel v-else-if="tab === 'tracks'" />
          <SettingsPanel v-else />
        </main>
      </div>
    </template>
  </div>
</template>
