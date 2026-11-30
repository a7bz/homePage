<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useMutation } from "@tanstack/vue-query";
import type { SettingsInput } from "@homepage/shared";
import { api } from "../../lib/api";
import { rawSettings, loadSettings, DEFAULT_AVATAR, DEFAULT_FAVICON } from "../../lib/settings";
import { pushToast } from "../../lib/toast";
import AppIcon from "../AppIcon.vue";
import AdminCollapse from "./AdminCollapse.vue";
import MediaField from "./MediaField.vue";
import ToggleSwitch from "./ToggleSwitch.vue";

const { t } = useI18n();

/* ---------- 站点设置表单（中文与英文各保存一份） ---------- */
interface SiteForm {
  siteName: string;
  siteNameEn: string;
  author: string;
  authorEn: string;
  description: string;
  descriptionEn: string;
  avatar: string;
  cover: string;
  favicon: string;
  location: string;
  locationEn: string;
  latitude: number;
  longitude: number;
  weatherSource: "browser" | "ip" | "config";
  musicEnabled: boolean;
  musicAutoplay: boolean;
  musicVolume: number;
  icp: string;
  icpUrl: string;
  police: string;
  policeUrl: string;
  footerText: string;
  footerTextEn: string;
  siteStart: string;
  githubUsername: string;
}

function snapshot(): SiteForm {
  return {
    siteName: rawSettings.siteName,
    siteNameEn: rawSettings.siteNameEn,
    author: rawSettings.author,
    authorEn: rawSettings.authorEn,
    description: rawSettings.description,
    descriptionEn: rawSettings.descriptionEn,
    avatar: rawSettings.avatar,
    cover: rawSettings.cover,
    favicon: rawSettings.favicon,
    location: rawSettings.location,
    locationEn: rawSettings.locationEn,
    latitude: rawSettings.latitude,
    longitude: rawSettings.longitude,
    weatherSource: rawSettings.weatherSource,
    musicEnabled: rawSettings.musicEnabled,
    musicAutoplay: rawSettings.musicAutoplay,
    musicVolume: rawSettings.musicVolume,
    icp: rawSettings.icp,
    icpUrl: rawSettings.icpUrl,
    police: rawSettings.police,
    policeUrl: rawSettings.policeUrl,
    footerText: rawSettings.footerText,
    footerTextEn: rawSettings.footerTextEn,
    siteStart: rawSettings.siteStart,
    githubUsername: rawSettings.githubUsername,
  };
}

const form = ref<SiteForm>(snapshot());
const typingText = ref(rawSettings.typing.join("\n"));
const typingTextEn = ref(rawSettings.typingEn.join("\n"));
const savedAt = ref("");

/** 逐字段比较，避免依赖对象键顺序（JSON.stringify 会因展开顺序不同而误判）。 */
function sameAsSaved(): boolean {
  const saved = snapshot();
  for (const key of Object.keys(saved) as (keyof SiteForm)[]) {
    if (form.value[key] !== saved[key]) return false;
  }
  return (
    typingText.value === rawSettings.typing.join("\n") &&
    typingTextEn.value === rawSettings.typingEn.join("\n")
  );
}

const dirty = computed(() => !sameAsSaved());

/* settings 可能在页面挂载后才从远端返回；未编辑时自动同步最新值。 */
watch(
  () =>
    rawSettings.siteName +
    rawSettings.siteNameEn +
    rawSettings.author +
    rawSettings.authorEn +
    rawSettings.description +
    rawSettings.descriptionEn +
    rawSettings.typing.join("|") +
    rawSettings.typingEn.join("|"),
  () => {
    if (!dirty.value) reset();
  },
);

const saveMutation = useMutation({
  mutationFn: (payload: SettingsInput) => api.updateSettings(payload),
  onSuccess: async () => {
    await loadSettings();
    form.value = snapshot();
    typingText.value = rawSettings.typing.join("\n");
    typingTextEn.value = rawSettings.typingEn.join("\n");
    savedAt.value = new Date().toLocaleTimeString();
    pushToast(t("admin.saved"));
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10);

function submit() {
  const payload: SettingsInput = {
    ...form.value,
    typing: lines(typingText.value),
    typingEn: lines(typingTextEn.value),
  };
  saveMutation.mutate(payload);
}

function reset() {
  form.value = snapshot();
  typingText.value = rawSettings.typing.join("\n");
  typingTextEn.value = rawSettings.typingEn.join("\n");
}

/** 有未保存修改时离开页面给出提示。 */
function onBeforeUnload(event: BeforeUnloadEvent) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = "";
}

onMounted(() => window.addEventListener("beforeunload", onBeforeUnload));
onBeforeUnmount(() => window.removeEventListener("beforeunload", onBeforeUnload));

const weatherOptions = [
  { value: "browser", key: "admin.weatherBrowser" },
  { value: "ip", key: "admin.weatherIp" },
  { value: "config", key: "admin.weatherConfig" },
] as const;

/** 折叠面板展开状态；默认只展开「基础信息」。 */
const openSections = ref<Record<string, boolean>>({
  basic: true,
  media: false,
  weather: false,
  music: false,
  legal: false,
  github: false,
});

/** 各分组是否含未保存修改，收起时也能看到提示。 */
const sectionDirty = computed(() => {
  const saved = snapshot();
  const diff = (keys: (keyof SiteForm)[]) => keys.some((key) => form.value[key] !== saved[key]);
  return {
    basic:
      diff([
        "siteName",
        "siteNameEn",
        "author",
        "authorEn",
        "description",
        "descriptionEn",
        "siteStart",
      ]) ||
      typingText.value !== rawSettings.typing.join("\n") ||
      typingTextEn.value !== rawSettings.typingEn.join("\n"),
    media: diff(["avatar", "cover", "favicon"]),
    weather: diff(["location", "locationEn", "latitude", "longitude", "weatherSource"]),
    music: diff(["musicEnabled", "musicAutoplay", "musicVolume"]),
    legal: diff(["icp", "icpUrl", "police", "policeUrl", "footerText", "footerTextEn"]),
    github: diff(["githubUsername"]),
  };
});

function toggleAll(open: boolean) {
  for (const key of Object.keys(openSections.value)) openSections.value[key] = open;
}

const allOpen = computed(() => Object.values(openSections.value).every(Boolean));
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-end">
      <button type="button" class="btn btn-ghost btn-sm" @click="toggleAll(!allOpen)">
        <AppIcon :name="allOpen ? 'arrowUp' : 'arrowDown'" class="h-3.5 w-3.5" />
        {{ allOpen ? t("admin.collapseAll") : t("admin.expandAll") }}
      </button>
    </div>

    <!-- 基础信息 -->
    <AdminCollapse
      v-model:open="openSections.basic"
      :title="t('admin.groupBasic')"
      :desc="t('admin.groupBasicDesc')"
      icon="home"
      :dirty="sectionDirty.basic"
    >
      <div class="space-y-4">
        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.siteName") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <input v-model="form.siteName" class="input" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.siteName") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <input v-model="form.siteNameEn" class="input" :placeholder="form.siteName" />
          </label>
        </div>

        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.author") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <input v-model="form.author" class="input" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.author") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <input v-model="form.authorEn" class="input" :placeholder="form.author" />
          </label>
        </div>

        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.description") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <textarea v-model="form.description" rows="2" class="input" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.description") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <textarea
              v-model="form.descriptionEn"
              rows="2"
              class="input"
              :placeholder="form.description"
            />
          </label>
        </div>

        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.typing") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <textarea v-model="typingText" rows="3" class="input font-mono text-xs" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.typing") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <textarea
              v-model="typingTextEn"
              rows="3"
              class="input font-mono text-xs"
              :placeholder="typingText"
            />
          </label>
        </div>
        <span class="block text-[0.68rem] text-faint">{{ t("admin.typingHint") }}</span>

        <label class="field max-w-[14rem]">
          <span class="label">{{ t("admin.siteStart") }}</span>
          <input v-model="form.siteStart" class="input" type="date" />
        </label>

        <p
          class="flex items-start gap-2 rounded-xl border border-glass-border bg-glass px-3 py-2 text-[0.68rem] leading-relaxed text-faint"
        >
          <AppIcon name="quote" class="mt-0.5 h-3 w-3 shrink-0" />
          {{ t("admin.langFallback") }}
        </p>
      </div>
    </AdminCollapse>

    <!-- 图片 -->
    <AdminCollapse
      v-model:open="openSections.media"
      :title="t('admin.groupMedia')"
      :desc="t('admin.groupMediaDesc')"
      icon="image"
      :dirty="sectionDirty.media"
    >
      <div class="space-y-3.5">
        <MediaField
          v-model="form.avatar"
          :label="t('admin.avatar')"
          :hint="t('admin.avatarHint')"
          :fallback="DEFAULT_AVATAR"
          round
        />
        <MediaField v-model="form.cover" :label="t('admin.cover')" :hint="t('admin.coverHint')" />
        <MediaField
          v-model="form.favicon"
          :label="t('admin.favicon')"
          :hint="t('admin.faviconHint')"
          :fallback="DEFAULT_FAVICON"
        />
      </div>
    </AdminCollapse>

    <!-- 天气 -->
    <AdminCollapse
      v-model:open="openSections.weather"
      :title="t('admin.groupWeather')"
      :desc="t('admin.groupWeatherDesc')"
      icon="compass"
      :dirty="sectionDirty.weather"
    >
      <div class="space-y-4">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="opt in weatherOptions"
            :key="opt.value"
            type="button"
            class="btn btn-sm"
            :class="form.weatherSource === opt.value ? 'btn-primary' : 'btn-outline'"
            @click="form.weatherSource = opt.value"
          >
            {{ t(opt.key) }}
          </button>
        </div>

        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.location") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <input v-model="form.location" class="input" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.location") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <input v-model="form.locationEn" class="input" :placeholder="form.location" />
          </label>
        </div>

        <div class="field-grid">
          <label class="field">
            <span class="label">{{ t("admin.latitude") }}</span>
            <input v-model.number="form.latitude" type="number" step="0.0001" class="input" />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.longitude") }}</span>
            <input v-model.number="form.longitude" type="number" step="0.0001" class="input" />
          </label>
        </div>
      </div>
    </AdminCollapse>

    <!-- 音乐 -->
    <AdminCollapse
      v-model:open="openSections.music"
      :title="t('admin.groupMusic')"
      :desc="t('admin.groupMusicDesc')"
      icon="music"
      :dirty="sectionDirty.music"
    >
      <div class="space-y-3">
        <ToggleSwitch v-model="form.musicEnabled" :label="t('admin.musicEnabled')" />
        <ToggleSwitch v-model="form.musicAutoplay" :label="t('admin.musicAutoplay')" />

        <label class="field block">
          <span class="label">{{ t("admin.musicVolume") }} — {{ form.musicVolume }}</span>
          <input
            v-model.number="form.musicVolume"
            type="range"
            min="0"
            max="1"
            step="0.05"
            class="range"
          />
        </label>
      </div>
    </AdminCollapse>

    <!-- 备案 -->
    <AdminCollapse
      v-model:open="openSections.legal"
      :title="t('admin.groupLegal')"
      :desc="t('admin.groupLegalDesc')"
      icon="blog"
      :dirty="sectionDirty.legal"
    >
      <div class="space-y-4">
        <div class="field-grid">
          <label class="field">
            <span class="label">{{ t("admin.icp") }}</span>
            <input v-model="form.icp" class="input" />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.icpUrl") }}</span>
            <input v-model="form.icpUrl" class="input" />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.police") }}</span>
            <input v-model="form.police" class="input" />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.policeUrl") }}</span>
            <input v-model="form.policeUrl" class="input" />
          </label>
        </div>

        <div class="lang-pair">
          <label class="field">
            <span class="label">
              {{ t("admin.footerText") }}
              <em class="lang-tag">{{ t("admin.langZh") }}</em>
            </span>
            <input v-model="form.footerText" class="input" />
          </label>
          <label class="field">
            <span class="label">
              {{ t("admin.footerText") }}
              <em class="lang-tag lang-tag-en">{{ t("admin.langEn") }}</em>
            </span>
            <input v-model="form.footerTextEn" class="input" :placeholder="form.footerText" />
          </label>
        </div>
      </div>
    </AdminCollapse>

    <!-- GitHub -->
    <AdminCollapse
      v-model:open="openSections.github"
      :title="t('admin.groupGithub')"
      :desc="t('admin.groupGithubDesc')"
      icon="github"
      :dirty="sectionDirty.github"
    >
      <label class="field max-w-[18rem]">
        <span class="label">{{ t("admin.githubUsername") }}</span>
        <input v-model="form.githubUsername" class="input" placeholder="octocat" />
      </label>
    </AdminCollapse>

    <p class="flex items-start gap-2 rounded-xl border border-glass-border bg-glass px-3.5 py-2.5 text-[0.72rem] leading-relaxed text-faint">
      <AppIcon name="quote" class="mt-0.5 h-3.5 w-3.5 shrink-0" />
      {{ t("admin.fallbackNote") }}
    </p>

    <div class="admin-savebar">
      <span class="admin-dot" :class="{ dirty }" />
      <span class="text-xs" :class="dirty ? 'text-fg' : 'text-faint'">
        {{ dirty ? t("admin.unsaved") : savedAt ? t("admin.savedAt", { time: savedAt }) : t("admin.allSynced") }}
      </span>
      <div class="ml-auto flex items-center gap-2">
        <button type="button" class="btn btn-ghost" :disabled="!dirty" @click="reset">
          {{ t("admin.reset") }}
        </button>
        <button type="button" class="btn btn-primary" :disabled="!dirty || saveMutation.isPending.value" @click="submit">
          {{ saveMutation.isPending.value ? t("admin.saving") : t("admin.save") }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lang-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.lang-tag {
  display: inline-block;
  margin-left: 0.35rem;
  padding: 0 0.32rem;
  border-radius: 0.3rem;
  font-size: 0.6rem;
  font-style: normal;
  letter-spacing: 0.02em;
  color: var(--c-text-3);
  border: 1px solid var(--c-border);
}

.lang-tag-en {
  color: var(--c-accent);
  border-color: color-mix(in oklab, var(--c-accent) 45%, transparent);
}

@media (max-width: 640px) {
  .lang-pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
