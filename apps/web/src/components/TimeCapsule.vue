<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTimeCapsule } from "../composables/useTimeCapsule";
import { settings } from "../lib/settings";
import { prefs } from "../lib/prefs";

const { t } = useI18n();
const { items } = useTimeCapsule();

const nameKey: Record<string, string> = {
  day: "time.day",
  week: "time.week",
  month: "time.month",
  year: "time.year",
};

const unitKey: Record<string, string> = {
  hours: "time.hours",
  days: "time.days",
};

/* 建站日期统计（同参考项目 siteDateStatistics） */
const startDateText = computed(() => {
  const raw = settings.siteStart?.trim();
  if (!raw) return "";
  const start = new Date(raw);
  if (Number.isNaN(start.getTime())) return "";
  const now = new Date();
  const days = Math.max(
    0,
    Math.floor((now.getTime() - start.getTime()) / 86400000),
  );
  const years = now.getFullYear() - start.getFullYear();
  return t("capsule.siteStart", { days, years: Math.max(years, 0) });
});

const showStart = computed(() => Boolean(startDateText.value) && prefs.siteStartShow);
</script>

<template>
  <div class="time-capsule">
    <div class="title">
      <svg class="t-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 2h12M6 22h12M17 2v5l-4.5 5L17 17v5M7 2v5l4.5 5L7 17v5" />
      </svg>
      <span>{{ t("capsule.title") }}</span>
    </div>

    <div v-if="items.length" class="all-capsule">
      <div v-for="item in items" :key="item.tag" class="capsule-item">
        <div class="item-title">
          <span class="percentage">
            {{ t(nameKey[item.tag] ?? "time.day") }}{{ t("capsule.passed") }}
            <strong>{{ item.passed }}</strong>
            {{ t(unitKey[item.unit] ?? "time.days") }}
          </span>
          <span class="remaining">
            {{ t("capsule.remaining") }}&nbsp;{{ item.remaining }}&nbsp;{{ t(unitKey[item.unit] ?? "time.days") }}
          </span>
        </div>
        <div class="bar">
          <div class="bar-fill" :style="{ width: `${item.percentage}%` }">
            <span>{{ item.percentage }}%</span>
          </div>
        </div>
      </div>

      <!-- 建站日期（同参考项目，可在设置面板关闭） -->
      <div v-if="showStart" class="capsule-item start">
        <div class="item-title">{{ startDateText }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.time-capsule {
  width: 100%;

  .title {
    display: flex;
    flex-direction: row;
    align-items: center;
    margin: 0.2rem 0 0.5rem;
    font-size: 1.1rem;
    color: #fff;

    .t-icon {
      width: 20px;
      height: 20px;
      margin-right: 8px;
      color: rgba(255, 255, 255, 0.85);
    }
  }

  .all-capsule {
    .capsule-item {
      margin-bottom: 0.75rem;

      &:last-child {
        margin-bottom: 0;
      }

      &.start .item-title {
        justify-content: center;
        opacity: 0.8;
        font-size: 0.85rem;
        margin-bottom: 0;
      }

      .item-title {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        margin: 0.75rem 0 0.4rem;
        font-size: 0.92rem;
        color: rgba(255, 255, 255, 0.95);

        strong {
          color: #fff;
        }

        .remaining {
          opacity: 0.6;
          font-size: 0.82rem;
          font-style: oblique;
        }
      }

      .bar {
        height: 20px;
        border-radius: 6px;
        overflow: hidden;
        background-color: #00000020;

        .bar-fill {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          background-color: #efefef;
          transition: width 1s ease;
          min-width: 52px;

          span {
            font-size: 0.78rem;
            font-weight: 600;
            color: #564d59;
            font-variant-numeric: tabular-nums;
          }
        }
      }
    }
  }
}

/* 手机端：盒子里的「已过 / 剩余」允许折行，避免横向溢出 */
@media (max-width: 560px) {
  .all-capsule .capsule-item .item-title {
    flex-wrap: wrap;
    gap: 0.15rem 0.5rem;
    font-size: 0.85rem;
  }

  .all-capsule .capsule-item .item-title .remaining {
    font-size: 0.76rem;
  }
}
</style>
