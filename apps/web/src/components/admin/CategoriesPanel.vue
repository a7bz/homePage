<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { Category, CategoryInput } from "@homepage/shared";
import { api } from "../../lib/api";
import { moveBy, useSortable } from "../../lib/sortable";
import { pushToast } from "../../lib/toast";
import AppIcon from "../AppIcon.vue";
import AdminSheet from "./AdminSheet.vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import IconPicker from "./IconPicker.vue";

const { t } = useI18n();
const queryClient = useQueryClient();

const { data: categories, isLoading } = useQuery({ queryKey: ["categories"], queryFn: api.listCategories });
const { data: projects } = useQuery({ queryKey: ["projects"], queryFn: api.listProjects });

const usage = computed(() => {
  const map = new Map<string, number>();
  for (const p of projects.value ?? []) {
    if (!p.categoryId) continue;
    map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
  }
  return map;
});

const emptyCategory: { name: string; nameEn: string; icon: string; sort: number } = {
  name: "",
  nameEn: "",
  icon: "link",
  sort: 0,
};
const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const form = ref<{ name: string; nameEn: string; icon: string; sort: number }>({
  name: "",
  nameEn: "",
  icon: "link",
  sort: 0,
});
const formError = ref("");

const drawerTitle = computed(() =>
  editingId.value ? t("admin.editCategory") : t("admin.addCategory"),
);

function openCreate() {
  editingId.value = null;
  form.value = { ...emptyCategory };
  formError.value = "";
  drawerOpen.value = true;
}

function openEdit(c: Category) {
  editingId.value = c.id;
  form.value = { name: c.name, nameEn: c.nameEn, icon: c.icon, sort: c.sort };
  formError.value = "";
  drawerOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: (payload: CategoryInput) =>
    editingId.value ? api.updateCategory(editingId.value, payload) : api.createCategory(payload),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    pushToast(editingId.value ? t("admin.updated") : t("admin.created"));
    drawerOpen.value = false;
  },
  onError: (error) => {
    formError.value = (error as Error).message;
  },
});

function submit() {
  formError.value = "";
  if (!form.value.name.trim()) {
    formError.value = t("admin.required", { field: t("admin.name") });
    return;
  }
  saveMutation.mutate({
    ...form.value,
    name: form.value.name.trim(),
    nameEn: form.value.nameEn.trim(),
    icon: form.value.icon || "link",
  });
}

const pendingDelete = ref<Category | null>(null);
const deleteMutation = useMutation({
  mutationFn: (id: string) => api.deleteCategory(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    pushToast(t("admin.deleted"));
    pendingDelete.value = null;
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

const { dragId, start, end, reorder } = useSortable();
const dropTarget = ref<string | null>(null);

const reorderMutation = useMutation({
  mutationFn: (ids: string[]) => api.reorderCategories(ids),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    pushToast(t("admin.reordered"));
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

function onDrop(targetId: string) {
  dropTarget.value = null;
  const ids = reorder(categories.value ?? [], targetId);
  if (ids) reorderMutation.mutate(ids);
}

function nudge(id: string, delta: -1 | 1) {
  const ids = moveBy(categories.value ?? [], id, delta);
  if (ids) reorderMutation.mutate(ids);
}

/** 删除分类会把它下面的项目变成「未分类」，先提示影响范围。 */
const deleteMessage = computed(() => {
  const name = pendingDelete.value?.name ?? "";
  const count = pendingDelete.value ? usage.value.get(pendingDelete.value.id) ?? 0 : 0;
  return count
    ? t("admin.deleteCategoryMessage", { name, count })
    : t("admin.deleteMessage", { name });
});
</script>

<template>
  <div>
    <div class="admin-toolbar">
      <p class="text-xs text-faint">{{ t("admin.categoryHint") }}</p>
      <button type="button" class="btn btn-primary ml-auto" @click="openCreate">
        <AppIcon name="plus" class="h-3.5 w-3.5" />
        {{ t("admin.addCategory") }}
      </button>
    </div>

    <p v-if="(categories?.length ?? 0) > 1" class="hint mb-2.5 px-1">{{ t("admin.dragHint") }}</p>

    <div v-if="isLoading" class="admin-empty">{{ t("admin.loading") }}</div>

    <div v-else-if="!categories?.length" class="admin-empty">
      <AppIcon name="folder" class="h-6 w-6" />
      <p class="text-sm">{{ t("admin.emptyCategories") }}</p>
    </div>

    <ul v-else class="admin-list">
      <li
        v-for="(c, index) in categories"
        :key="c.id"
        draggable="true"
        class="admin-row"
        :class="{ dragging: dragId === c.id, 'drop-target': dropTarget === c.id && dragId !== c.id }"
        @dragstart="start(c.id)"
        @dragend="end(); dropTarget = null"
        @dragover.prevent="dropTarget = c.id"
        @dragleave="dropTarget === c.id && (dropTarget = null)"
        @drop="onDrop(c.id)"
      >
        <span class="admin-handle" :title="t('admin.dragHint')">
          <AppIcon name="drag" class="h-4 w-4" />
        </span>

        <span class="icon-tile h-9 w-9 shrink-0">
          <AppIcon :name="c.icon" class="h-4 w-4 text-fg" />
        </span>

        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold text-fg">{{ c.name }}</div>
          <div class="text-[0.68rem] text-faint">
            {{ t("admin.projectCount", { count: usage.get(c.id) ?? 0 }) }}
          </div>
        </div>

        <div class="admin-actions">
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === 0"
            :title="t('admin.moveUp')"
            @click="nudge(c.id, -1)"
          >
            <AppIcon name="arrowUp" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === categories.length - 1"
            :title="t('admin.moveDown')"
            @click="nudge(c.id, 1)"
          >
            <AppIcon name="arrowDown" class="h-3.5 w-3.5" />
          </button>
          <button type="button" class="admin-icon-btn" :title="t('admin.edit')" @click="openEdit(c)">
            <AppIcon name="edit" class="h-3.5 w-3.5" />
          </button>
          <button type="button" class="admin-icon-btn danger" :title="t('admin.remove')" @click="pendingDelete = c">
            <AppIcon name="trash" class="h-3.5 w-3.5" />
          </button>
        </div>
      </li>
    </ul>

    <AdminSheet :open="drawerOpen" :title="drawerTitle" @close="drawerOpen = false">
      <form id="category-form" class="space-y-4" @submit.prevent="submit">
        <label class="field">
          <span class="label">{{ t("admin.name") }}</span>
          <input v-model="form.name" class="input" required :placeholder="t('admin.categoryNamePlaceholder')" />
        </label>
        <label class="field">
          <span class="label">
            {{ t("admin.name") }}
            <em class="ml-1 rounded bg-accent/10 px-1 text-[0.6rem] not-italic text-accent">{{ t("admin.langEn") }}</em>
          </span>
          <input v-model="form.nameEn" class="input" :placeholder="form.name" />
        </label>
        <div class="field">
          <span class="label">{{ t("admin.icon") }}</span>
          <IconPicker v-model="form.icon" />
        </div>
        <p v-if="formError" class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{{ formError }}</p>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="drawerOpen = false">{{ t("admin.cancel") }}</button>
        <button type="submit" form="category-form" class="btn btn-primary" :disabled="saveMutation.isPending.value">
          {{ saveMutation.isPending.value ? t("admin.saving") : editingId ? t("admin.save") : t("admin.add") }}
        </button>
      </template>
    </AdminSheet>

    <ConfirmDialog
      :open="Boolean(pendingDelete)"
      :title="t('admin.deleteTitle')"
      :message="deleteMessage"
      :confirm-label="t('admin.remove')"
      :cancel-label="t('admin.cancel')"
      danger
      :busy="deleteMutation.isPending.value"
      @confirm="pendingDelete && deleteMutation.mutate(pendingDelete.id)"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
