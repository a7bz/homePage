<script setup lang="ts">
import { computed, ref } from "vue";
import type { Project } from "@homepage/shared";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{ project: Project }>();

const failed = ref(false);

const initial = computed(() => props.project.name.trim().slice(0, 1).toUpperCase());
const favicon = computed(() => {
  if (props.project.icon) return props.project.icon;
  try {
    const host = new URL(props.project.url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return "";
  }
});
</script>

<template>
  <a
    :href="project.url"
    target="_blank"
    rel="noopener"
    :title="project.description || project.name"
    class="item cards"
  >
    <span class="icon-wrap">
      <img
        v-if="favicon && !failed"
        :src="favicon"
        :alt="project.name"
        class="icon"
        loading="lazy"
        @error="failed = true"
      />
      <span v-else class="icon-fallback">{{ initial }}</span>
    </span>
    <span class="name">{{ project.name }}</span>
    <AppIcon v-if="project.featured" name="star" class="star" />
  </a>
</template>

<style scoped>
.item {
  height: 100%;
  min-height: 84px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0 10px;
  border-radius: 8px;
  background-color: #00000040;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  cursor: pointer;
  text-decoration: none;
  transition: transform 0.3s, background-color 0.3s;
  animation: fade 0.5s;

  &:hover {
    transform: scale(1.02);
    background-color: rgb(0 0 0 / 40%);
  }

  &:active {
    transform: scale(1);
  }

  .icon-wrap {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    flex-shrink: 0;

    .icon {
      width: 26px;
      height: 26px;
      border-radius: 6px;
    }

    .icon-fallback {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border-radius: 6px;
      background-color: rgba(255, 255, 255, 0.14);
      font-size: 0.85rem;
      font-weight: 700;
      color: #fff;
    }
  }

  .name {
    font-size: 1.1rem;
    margin-left: 8px;
    color: #fff;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .star {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    color: #fbd68d;
  }

  @media (min-width: 720px) and (max-width: 820px) {
    .name {
      display: none;
    }
  }

  @media (max-width: 720px) {
    height: 80px;
  }

  @media (max-width: 460px) {
    flex-direction: column;
    gap: 0.4rem;

    .name {
      font-size: 1rem;
      margin-left: 0;
      margin-top: 8px;
    }
  }
}
</style>
