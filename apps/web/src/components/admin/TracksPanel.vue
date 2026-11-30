<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { Track, TrackInput } from "@homepage/shared";
import { api } from "../../lib/api";
import { moveBy, useSortable } from "../../lib/sortable";
import { pushToast } from "../../lib/toast";
import AppIcon from "../AppIcon.vue";
import AdminSheet from "./AdminSheet.vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import MediaField from "./MediaField.vue";

const { t } = useI18n();
const queryClient = useQueryClient();

const { data: tracks, isLoading } = useQuery({ queryKey: ["tracks"], queryFn: api.listTracks });

const total = computed(() => tracks.value?.length ?? 0);

const emptyTrack: { name: string; artist: string; url: string; cover: string; sort: number } = {
  name: "",
  artist: "",
  url: "",
  cover: "",
  sort: 0,
};
const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const form = ref<{ name: string; artist: string; url: string; cover: string; sort: number }>({
  name: "",
  artist: "",
  url: "",
  cover: "",
  sort: 0,
});
const formError = ref("");

const drawerTitle = computed(() =>
  editingId.value ? t("admin.editTrack") : t("admin.addTrack"),
);

function openCreate() {
  editingId.value = null;
  form.value = { ...emptyTrack };
  formError.value = "";
  drawerOpen.value = true;
}

function openEdit(tr: Track) {
  editingId.value = tr.id;
  form.value = { name: tr.name, artist: tr.artist, url: tr.url, cover: tr.cover ?? "", sort: tr.sort };
  formError.value = "";
  drawerOpen.value = true;
}

const saveMutation = useMutation({
  mutationFn: (payload: TrackInput) =>
    editingId.value ? api.updateTrack(editingId.value, payload) : api.createTrack(payload),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["tracks"] });
    pushToast(editingId.value ? t("admin.updated") : t("admin.created"));
    drawerOpen.value = false;
  },
  onError: (error) => {
    formError.value = (error as Error).message;
  },
});

function submit() {
  formError.value = "";
  const name = form.value.name.trim();
  const url = form.value.url.trim();
  if (!name) {
    formError.value = t("admin.required", { field: t("admin.trackName") });
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    formError.value = t("admin.urlInvalid");
    return;
  }
  saveMutation.mutate({ ...form.value, name, url });
}

const pendingDelete = ref<Track | null>(null);
const deleteMutation = useMutation({
  mutationFn: (id: string) => api.deleteTrack(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["tracks"] });
    pushToast(t("admin.deleted"));
    pendingDelete.value = null;
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

const { dragId, start, end, reorder } = useSortable();
const dropTarget = ref<string | null>(null);

const reorderMutation = useMutation({
  mutationFn: (ids: string[]) => api.reorderTracks(ids),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["tracks"] });
    pushToast(t("admin.reordered"));
  },
  onError: (error) => pushToast((error as Error).message, "error"),
});

function onDrop(targetId: string) {
  dropTarget.value = null;
  const ids = reorder(tracks.value ?? [], targetId);
  if (ids) reorderMutation.mutate(ids);
}

function nudge(id: string, delta: -1 | 1) {
  const ids = moveBy(tracks.value ?? [], id, delta);
  if (ids) reorderMutation.mutate(ids);
}
</script>

<template>
  <div>
    <div class="admin-toolbar">
      <p class="text-xs text-faint">{{ t("admin.trackCount", { count: total }) }}</p>
      <button type="button" class="btn btn-primary ml-auto" @click="openCreate">
        <AppIcon name="plus" class="h-3.5 w-3.5" />
        {{ t("admin.addTrack") }}
      </button>
    </div>

    <p v-if="total > 1" class="hint mb-2.5 px-1">{{ t("admin.dragHint") }}</p>

    <div v-if="isLoading" class="admin-empty">{{ t("admin.loading") }}</div>

    <div v-else-if="!tracks?.length" class="admin-empty">
      <AppIcon name="music" class="h-6 w-6" />
      <p class="text-sm">{{ t("admin.emptyTracks") }}</p>
    </div>

    <ul v-else class="admin-list">
      <li
        v-for="(tr, index) in tracks"
        :key="tr.id"
        draggable="true"
        class="admin-row"
        :class="{ dragging: dragId === tr.id, 'drop-target': dropTarget === tr.id && dragId !== tr.id }"
        @dragstart="start(tr.id)"
        @dragend="end(); dropTarget = null"
        @dragover.prevent="dropTarget = tr.id"
        @dragleave="dropTarget === tr.id && (dropTarget = null)"
        @drop="onDrop(tr.id)"
      >
        <span class="admin-handle" :title="t('admin.dragHint')">
          <AppIcon name="drag" class="h-4 w-4" />
        </span>

        <span class="media-preview !h-9 !w-9 !rounded-md">
          <img v-if="tr.cover" :src="tr.cover" :alt="tr.name" class="h-full w-full object-cover" loading="lazy" />
          <AppIcon v-else name="music" class="h-4 w-4 text-faint" />
        </span>

        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold text-fg">{{ tr.name }}</div>
          <div class="truncate text-[0.68rem] text-faint">{{ tr.artist || t("admin.unknownArtist") }}</div>
        </div>

        <div class="admin-actions">
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === 0"
            :title="t('admin.moveUp')"
            @click="nudge(tr.id, -1)"
          >
            <AppIcon name="arrowUp" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="admin-icon-btn optional"
            :disabled="index === tracks.length - 1"
            :title="t('admin.moveDown')"
            @click="nudge(tr.id, 1)"
          >
            <AppIcon name="arrowDown" class="h-3.5 w-3.5" />
          </button>
          <button type="button" class="admin-icon-btn" :title="t('admin.edit')" @click="openEdit(tr)">
            <AppIcon name="edit" class="h-3.5 w-3.5" />
          </button>
          <button type="button" class="admin-icon-btn danger" :title="t('admin.remove')" @click="pendingDelete = tr">
            <AppIcon name="trash" class="h-3.5 w-3.5" />
          </button>
        </div>
      </li>
    </ul>

    <AdminSheet :open="drawerOpen" :title="drawerTitle" @close="drawerOpen = false">
      <form id="track-form" class="space-y-4" @submit.prevent="submit">
        <div class="field-grid">
          <label class="field">
            <span class="label">{{ t("admin.trackName") }}</span>
            <input v-model="form.name" class="input" required />
          </label>
          <label class="field">
            <span class="label">{{ t("admin.trackArtist") }}</span>
            <input v-model="form.artist" class="input" />
          </label>
        </div>
        <label class="field">
          <span class="label">{{ t("admin.trackUrl") }}</span>
          <input v-model="form.url" class="input" required placeholder="https://.../song.mp3" />
        </label>
        <MediaField v-model="form.cover" :label="t('admin.trackCover')" :hint="t('admin.trackCoverHint')" />
        <p v-if="formError" class="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{{ formError }}</p>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="drawerOpen = false">{{ t("admin.cancel") }}</button>
        <button type="submit" form="track-form" class="btn btn-primary" :disabled="saveMutation.isPending.value">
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
