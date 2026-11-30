<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { SocialLink, SocialLinkInput } from "@homepage/shared";
import { api } from "../../lib/api";
import { hostOf } from "../../lib/media";
import { pushToast } from "../../lib/toast";
import AppIcon from "../AppIcon.vue";
import AdminSheet from "./AdminSheet.vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import IconPicker from "./IconPicker.vue";

const { t } = useI18n();
const queryClient = useQueryClient();

const { data: socials, isLoading } = useQuery({ queryKey: ["socials"], queryFn: api.listSocials });

const emptySocial: { label: string; labelEn: string; url: string; icon: string; sort: number } = {
  label: "",
  labelEn: "",
  url: "",
  icon: "link",
  sort: 0,
};
const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const form = ref<{ label: string; labelEn: string; url: string; icon: string; sort: number }>({
  label: "",
  labelEn: "",
  url: "",
  icon: "link",
  sort: 0,
});
const formError = ref("");

const drawerTitle = computed(() =>
  editingId.value ? t("admin.editSocial") : t("admin.addSocial"),
);

function openCreate() {
  editingId.value = null;
  form.value = { ...emptySocial };
  formError.value = "";
  drawerOpen.value = true;
}

function openEdit(s: SocialLink) {
  editingId.value = s.id;
  form.value = { label: s.label, labelEn: s.labelEn, url: s.url, icon: s.icon, sort: s.sort };
  formError.value = "";
  drawerOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: (payload: SocialLinkInput) =>
    editingId.value ? api.updateSocial(editingId.value, payload) : api.createSocial(payload),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["socials"] });
    pushToast(editingId.value ? t("admin.updated") : t("admin.created"));
    drawerOpen.value = false;
  },
  onError: (error) => {
    formError.value = (error as Error).message;
  },
});

function submit() {
  formError.value = "";
  const label = form.value.label.trim();
  const url = form.value.url.trim();
  if (!label) {
    formError.value = t("admin.required", { field: t("admin.name") });
    return;
  }
  if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) {
    formError.value = t("admin.urlInvalid");
    return;
  }
  saveMutation.mutate({
    ...form.value,
    label,
    labelEn: form.value.labelEn.trim(),
    url,
    icon: form.value.icon || "link",
  });
}

const pendingDelete = ref<SocialLink | null>(null);
const deleteMutation = useMutation({
  mutationFn: (id: string) => api.deleteSocial(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["socials"] });
    pushToast(t("admin.deleted"));
    pendingDelete.value = null;
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});
</script>

<template>
  <div>
    <div class="admin-toolbar">
      <p class="text-xs text-faint">{{ t("admin.socialHint") }}</p>
      <button type="button" class="btn btn-primary ml-auto" @click="openCreate">
        <AppIcon name="plus" class="h-3.5 w-3.5" />
        {{ t("admin.addSocial") }}
      </button>
    </div>

    <div v-if="isLoading" class="admin-empty">{{ t("admin.loading") }}</div>

    <div v-else-if="!socials?.length" class="admin-empty">
      <AppIcon name="link" class="h-6 w-6" />
      <p class="text-sm">{{ t("admin.emptySocials") }}</p>
    </div>

    <div v-else class="admin-grid">
      <div v-for="s in socials" :key="s.id" class="admin-tile">
        <span class="icon-tile h-9 w-9 shrink-0">
          <AppIcon :name="s.icon" class="h-4 w-4 text-fg" />
        </span>
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold text-fg">{{ s.label }}</div>
          <a
            :href="s.url"
            target="_blank"
            rel="noopener"
            class="block truncate font-mono text-[0.68rem] text-faint hover:text-accent hover:underline"
          >
            {{ hostOf(s.url) }}
          </a>
        </div>
        <div class="admin-actions">
          <button type="button" class="admin-icon-btn" :title="t('admin.edit')" @click="openEdit(s)">
            <AppIcon name="edit" class="h-3.5 w-3.5" />
          </button>
          <button type="button" class="admin-icon-btn danger" :title="t('admin.remove')" @click="pendingDelete = s">
            <AppIcon name="trash" class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <AdminSheet :open="drawerOpen" :title="drawerTitle" @close="drawerOpen = false">
      <form id="social-form" class="space-y-4" @submit.prevent="submit">
        <label class="field">
          <span class="label">{{ t("admin.name") }}</span>
          <input v-model="form.label" class="input" required placeholder="GitHub" />
        </label>
        <label class="field">
          <span class="label">
            {{ t("admin.name") }}
            <em class="ml-1 rounded bg-accent/10 px-1 text-[0.6rem] not-italic text-accent">{{ t("admin.langEn") }}</em>
          </span>
          <input v-model="form.labelEn" class="input" :placeholder="form.label" />
        </label>
        <label class="field">
          <span class="label">{{ t("admin.url") }}</span>
          <input v-model="form.url" class="input" required placeholder="https://github.com/you" />
        </label>
        <div class="field">
          <span class="label">{{ t("admin.icon") }}</span>
          <IconPicker v-model="form.icon" />
        </div>
        <p v-if="formError" class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{{ formError }}</p>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="drawerOpen = false">{{ t("admin.cancel") }}</button>
        <button type="submit" form="social-form" class="btn btn-primary" :disabled="saveMutation.isPending.value">
          {{ saveMutation.isPending.value ? t("admin.saving") : editingId ? t("admin.save") : t("admin.add") }}
        </button>
      </template>
    </AdminSheet>

    <ConfirmDialog
      :open="Boolean(pendingDelete)"
      :title="t('admin.deleteTitle')"
      :message="t('admin.deleteMessage', { name: pendingDelete?.label ?? '' })"
      :confirm-label="t('admin.remove')"
      :cancel-label="t('admin.cancel')"
      danger
      :busy="deleteMutation.isPending.value"
      @confirm="pendingDelete && deleteMutation.mutate(pendingDelete.id)"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
