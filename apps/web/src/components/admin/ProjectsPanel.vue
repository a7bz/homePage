<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { Project, ProjectInput } from "@homepage/shared";
import { api } from "../../lib/api";
import { faviconFor, hostOf, resolveMediaUrl } from "../../lib/media";
import { moveBy, useSortable } from "../../lib/sortable";
import { pushToast } from "../../lib/toast";
import AppIcon from "../AppIcon.vue";
import AdminSheet from "./AdminSheet.vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import MediaField from "./MediaField.vue";
import TagInput from "./TagInput.vue";
import ToggleSwitch from "./ToggleSwitch.vue";

const { t } = useI18n();
const queryClient = useQueryClient();

const { data: projects, isLoading } = useQuery({ queryKey: ["projects"], queryFn: api.listProjects });
const { data: categories } = useQuery({ queryKey: ["categories"], queryFn: api.listCategories });

const search = ref("");
const filterCategory = ref<string>("all");

const categoryName = computed(() => {
  const map = new Map<string, string>();
  for (const c of categories.value ?? []) map.set(c.id, c.name);
  return map;
});

const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return (projects.value ?? []).filter((p) => {
    if (filterCategory.value !== "all") {
      if (filterCategory.value === "none" ? p.categoryId : p.categoryId !== filterCategory.value) {
        return false;
      }
    }
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.url.toLowerCase().includes(q) ||
      p.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
});

/* ---------- 表单 ---------- */
interface ProjectForm {
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  url: string;
  repo: string;
  icon: string;
  tags: string[];
  featured: boolean;
  categoryId: string | null;
  sort: number;
}

const emptyProject: ProjectForm = {
  name: "",
  nameEn: "",
  description: "",
  descriptionEn: "",
  url: "",
  repo: "",
  icon: "",
  tags: [],
  featured: false,
  categoryId: null,
  sort: 0,
};

const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const form = ref<ProjectForm>({ ...emptyProject, tags: [] });
const formError = ref("");

const drawerTitle = computed(() =>
  editingId.value ? t("admin.editProject") : t("admin.addProject"),
);

function openCreate() {
  editingId.value = null;
  form.value = { ...emptyProject, tags: [] };
  formError.value = "";
  drawerOpen.value = true;
}

function openEdit(p: Project) {
  editingId.value = p.id;
  form.value = {
    name: p.name,
    nameEn: p.nameEn,
    description: p.description,
    descriptionEn: p.descriptionEn,
    url: p.url,
    repo: p.repo ?? "",
    icon: p.icon,
    tags: [...p.tags],
    featured: p.featured,
    categoryId: p.categoryId,
    sort: p.sort,
  };
  formError.value = "";
  drawerOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: (payload: ProjectInput) =>
    editingId.value
      ? api.updateProject(editingId.value, payload)
      : api.createProject(payload),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    pushToast(editingId.value ? t("admin.updated") : t("admin.created"));
    drawerOpen.value = false;
  },
  onError: (error) => {
    formError.value = (error as Error).message;
  },
});

function submit() {
  formError.value = "";
  const payload: ProjectInput = {
    ...form.value,
    name: form.value.name.trim(),
    nameEn: form.value.nameEn.trim(),
    description: form.value.description.trim(),
    descriptionEn: form.value.descriptionEn.trim(),
    url: form.value.url.trim(),
    repo: form.value.repo?.trim() ?? "",
    tags: form.value.tags.map((tag) => tag.trim()).filter(Boolean),
  };
  if (!payload.name) {
    formError.value = t("admin.required", { field: t("admin.name") });
    return;
  }
  if (!/^https?:\/\//i.test(payload.url)) {
    formError.value = t("admin.urlInvalid");
    return;
  }
  saveMutation.mutate(payload);
}

/* ---------- 删除 ---------- */
const pendingDelete = ref<Project | null>(null);
const deleteMutation = useMutation({
  mutationFn: (id: string) => api.deleteProject(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    pushToast(t("admin.deleted"));
    pendingDelete.value = null;
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

/* ---------- 排序 ---------- */
const { dragId, start, end, reorder } = useSortable();
const dropTarget = ref<string | null>(null);

const reorderMutation = useMutation({
  mutationFn: (ids: string[]) => api.reorderProjects(ids),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    pushToast(t("admin.reordered"));
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

function onDrop(targetId: string) {
  dropTarget.value = null;
  const ids = reorder(projects.value ?? [], targetId);
  if (ids) reorderMutation.mutate(ids);
}

function nudge(id: string, delta: -1 | 1) {
  const ids = moveBy(projects.value ?? [], id, delta);
  if (ids) reorderMutation.mutate(ids);
}

function iconOf(p: Project) {
  return resolveMediaUrl(p.icon) || faviconFor(p.url);
}

/** 外链图标可能加载失败（离线 / 防盗链），失败后回退到首字母。 */
const failedIcons = ref<Record<string, boolean>>({});

function markIconFailed(id: string) {
  failedIcons.value = { ...failedIcons.value, [id]: true };
}
</script>

<template>
  <div>
    <div class="admin-toolbar">
      <div class="admin-search">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M10 2a8 8 0 1 0 4.9 14.3l4.4 4.4 1.4-1.4-4.4-4.4A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" />
        </svg>
        <input v-model="search" class="input" :placeholder="t('admin.searchPlaceholder')" />
      </div>

      <select v-model="filterCategory" class="input select !w-auto min-w-[8.5rem]">
        <option value="all">{{ t("admin.filterAll") }}</option>
        <option value="none">{{ t("admin.uncategorized") }}</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>

      <button type="button" class="btn btn-primary ml-auto" @click="openCreate">
        <AppIcon name="plus" class="h-3.5 w-3.5" />
        {{ t("admin.addProject") }}
      </button>
    </div>

    <p v-if="(projects?.length ?? 0) > 1" class="hint mb-2.5 px-1">{{ t("admin.dragHint") }}</p>

    <div v-if="isLoading" class="admin-empty">{{ t("admin.loading") }}</div>

    <div v-else-if="!visible.length" class="admin-empty">
      <AppIcon name="grid" class="h-6 w-6" />
      <p class="text-sm">{{ projects?.length ? t("admin.noResults") : t("admin.emptyProjects") }}</p>
    </div>

    <ul v-else class="admin-list">
      <li
        v-for="(p, index) in visible"
        :key="p.id"
        :draggable="!search && filterCategory === 'all'"
        class="admin-row"
        :class="{ dragging: dragId === p.id, 'drop-target': dropTarget === p.id && dragId !== p.id }"
        @dragstart="start(p.id)"
        @dragend="end(); dropTarget = null"
        @dragover.prevent="dropTarget = p.id"
        @dragleave="dropTarget === p.id && (dropTarget = null)"
        @drop="onDrop(p.id)"
      >
        <span class="admin-handle" :title="t('admin.dragHint')" :class="{ 'opacity-30': search || filterCategory !== 'all' }">
          <AppIcon name="drag" class="h-4 w-4" />
        </span>

        <span class="icon-tile relative h-9 w-9 shrink-0 overflow-hidden">
          <!-- 首字母垫在底下：外链图标挂起或加载失败时仍有内容 -->
          <span class="absolute inset-0 grid place-items-center text-xs font-bold text-fg">
            {{ p.name.slice(0, 1).toUpperCase() }}
          </span>
          <img
            v-if="iconOf(p) && !failedIcons[p.id]"
            :src="iconOf(p)"
            :alt="p.name"
            class="relative h-5 w-5 rounded object-contain"
            loading="lazy"
            @error="markIconFailed(p.id)"
          />
        </span>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="truncate text-sm font-semibold text-fg">{{ p.name }}</span>
            <AppIcon v-if="p.featured" name="star" class="h-3 w-3 shrink-0 text-accent" />
          </div>
          <div class="mt-0.5 flex items-center gap-1.5 overflow-hidden">
            <span class="shrink-0 rounded bg-glass-strong px-1.5 py-px text-[0.65rem] text-muted">
              {{ p.categoryId ? categoryName.get(p.categoryId) ?? t("admin.uncategorized") : t("admin.uncategorized") }}
            </span>
            <span class="truncate font-mono text-[0.68rem] text-faint">{{ hostOf(p.url) }}</span>
          </div>
        </div>

        <div class="admin-actions">
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === 0 || Boolean(search) || filterCategory !== 'all'"
            :title="t('admin.moveUp')"
            @click="nudge(p.id, -1)"
          >
            <AppIcon name="arrowUp" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === visible.length - 1 || Boolean(search) || filterCategory !== 'all'"
            :title="t('admin.moveDown')"
            @click="nudge(p.id, 1)"
          >
            <AppIcon name="arrowDown" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="admin-icon-btn"
            :title="t('admin.edit')"
            @click="openEdit(p)"
          >
            <AppIcon name="edit" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="admin-icon-btn danger"
            :title="t('admin.remove')"
            @click="pendingDelete = p"
          >
            <AppIcon name="trash" class="h-3.5 w-3.5" />
          </button>
        </div>
      </li>
    </ul>

    <AdminSheet :open="drawerOpen" :title="drawerTitle" :hint="t('admin.projectHint')" @close="drawerOpen = false">
      <form id="project-form" class="space-y-4" @submit.prevent="submit">
        <div class="field-grid">
          <label class="field">
            <span class="label">{{ t("admin.name") }}</span>
            <input v-model="form.name" class="input" required :placeholder="t('admin.namePlaceholder')" />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.category") }}</span>
            <select v-model="form.categoryId" class="input select">
              <option :value="null">{{ t("admin.uncategorized") }}</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </label>
        </div>

        <label class="field">
          <span class="label">
            {{ t("admin.name") }}
            <em class="ml-1 rounded bg-accent/10 px-1 text-[0.6rem] not-italic text-accent">{{ t("admin.langEn") }}</em>
          </span>
          <input v-model="form.nameEn" class="input" :placeholder="form.name" />
        </label>

        <label class="field">
          <span class="label">{{ t("admin.url") }}</span>
          <input v-model="form.url" class="input" required placeholder="https://" />
        </label>

        <label class="field">
          <span class="label">{{ t("admin.repo") }}</span>
          <input v-model="form.repo" class="input" placeholder="https://github.com/..." />
        </label>

        <MediaField v-model="form.icon" :label="t('admin.icon')" :hint="t('admin.iconHint')" />

        <label class="field">
          <span class="label">{{ t("admin.description") }}</span>
          <textarea v-model="form.description" rows="3" class="input" :placeholder="t('admin.descPlaceholder')" />
        </label>

        <label class="field">
          <span class="label">
            {{ t("admin.description") }}
            <em class="ml-1 rounded bg-accent/10 px-1 text-[0.6rem] not-italic text-accent">{{ t("admin.langEn") }}</em>
          </span>
          <textarea v-model="form.descriptionEn" rows="3" class="input" :placeholder="form.description" />
        </label>

        <div class="field">
          <span class="label">{{ t("admin.tags") }}</span>
          <TagInput v-model="form.tags" :placeholder="t('admin.tagsPlaceholder')" />
        </div>

        <ToggleSwitch v-model="form.featured" :label="t('admin.featuredLabel')" />

        <p v-if="formError" class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{{ formError }}</p>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="drawerOpen = false">
          {{ t("admin.cancel") }}
        </button>
        <button type="submit" form="project-form" class="btn btn-primary" :disabled="saveMutation.isPending.value">
          {{ saveMutation.isPending.value ? t("admin.saving") : editingId ? t("admin.save") : t("admin.add") }}
        </button>
      </template>
    </AdminSheet>

    <ConfirmDialog
      :open="Boolean(pendingDelete)"
      :title="t('admin.deleteTitle')"
      :message="t('admin.deleteMessage', { name: pendingDelete?.name ?? '' })"
      :confirm-label="t('admin.remove')"
      :cancel-label="t('admin.cancel')"
      danger
      :busy="deleteMutation.isPending.value"
      @confirm="pendingDelete && deleteMutation.mutate(pendingDelete.id)"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
