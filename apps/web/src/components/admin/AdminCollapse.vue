<script setup lang="ts">
import { useId } from "vue";
import AppIcon from "../AppIcon.vue";

/** 后台可折叠卡片：点击标题行展开/收起，配合 v-model:open 使用。 */
defineProps<{
  title: string;
  desc?: string;
  icon?: string;
  open: boolean;
  dirty?: boolean;
}>();

const emit = defineEmits<{ "update:open": [value: boolean] }>();

const panelId = `admin-collapse-${useId()}`;
</script>

<template>
  <section class="admin-card admin-collapse" :class="{ open }">
    <button
      type="button"
      class="admin-collapse-head"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="emit('update:open', !open)"
    >
      <span v-if="icon" class="icon-tile h-8 w-8 shrink-0">
        <AppIcon :name="icon" class="h-4 w-4 text-fg" />
      </span>
      <span class="min-w-0 flex-1">
        <span class="admin-section-title block">{{ title }}</span>
        <span v-if="desc" class="admin-section-desc block">{{ desc }}</span>
      </span>
      <span v-if="dirty" class="admin-collapse-dirty" aria-hidden="true" />
      <AppIcon name="chevronDown" class="admin-collapse-chevron h-4 w-4 shrink-0" />
    </button>

    <div :id="panelId" class="admin-collapse-body" :inert="open ? undefined : true">
      <div class="admin-collapse-inner">
        <div class="admin-collapse-content">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
