<script setup lang="ts">
/**
 * 时光胶囊：今日 / 本周 / 本月 / 今年 进度条
 *
 * 霓虹玻璃皮肤下的数字可读性要点：
 * - 百分比移到进度条外（原先叠在渐变填充上，mix-blend-mode 会吃掉对比度）
 * - 统一 tabular-nums + 固定小数位，避免每秒刷新时数字跳动/换行
 * - 已度过 / 剩余 放到进度条下方，窄栏下不再被省略号截断
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTimeCapsule } from "../../composables/useTimeCapsule";
import type { CapsuleItem } from "../../composables/useTimeCapsule";
import { settings } from "../../lib/settings";
import { prefs } from "../../lib/prefs";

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

/** 每个维度的强调色（只影响进度条与百分比，保持霓虹色系统一） */
const tagTone: Record<string, string> = {
  day: "rgb(var(--h-cyan))",
  week: "rgb(var(--h-violet))",
  month: "rgb(var(--h-pink))",
  year: "rgb(var(--h-lime))",
};

/** 百分比：一位小数，100% 时不显示小数 */
function percentText(item: CapsuleItem) {
  const value = Number(item.percentage);
  if (!Number.isFinite(value)) return "0.0";
  if (value >= 99.95) return "100";
  return value.toFixed(1);
}

function unitOf(item: CapsuleItem) {
  return t(unitKey[item.unit] ?? "time.days").trim();
}

const startDateText = computed(() => {
  if (!prefs.siteStartShow) return "";
  const raw = settings.siteStart?.trim();
  if (!raw) return "";
  const start = new Date(raw);
  if (Number.isNaN(start.getTime())) return "";
  const now = new Date();
  const days = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000));
  const years = now.getFullYear() - start.getFullYear();
  return t("capsule.siteStart", { days, years: Math.max(years, 0) });
});
</script>

<template>
  <section class="capsule" data-reveal>
    <div class="h-panel card">
      <span class="h-glare" />
      <header class="head">
        <span class="h-kicker">
          <svg class="kicker-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2h12M6 22h12M17 2v5l-4.5 5L17 17v5M7 2v5l4.5 5L7 17v5" />
          </svg>
          {{ t("capsule.title") }}
        </span>
      </header>

      <div class="bars">
        <div
          v-for="item in items"
          :key="item.tag"
          class="row"
          :style="{ '--tone': tagTone[item.tag] ?? 'rgb(var(--h-cyan))' }"
        >
          <div class="row-head">
            <span class="row-name">
              <i class="dot" />
              {{ t(nameKey[item.tag] ?? "time.day") }}
            </span>
            <span class="row-pct h-mono">
              <strong>{{ percentText(item) }}</strong>
              <em>%</em>
            </span>
          </div>

          <div class="bar" role="progressbar" :aria-valuenow="Number(item.percentage)" aria-valuemin="0" aria-valuemax="100">
            <i class="bar-fill" :style="{ width: `${item.percentage}%` }">
              <span class="bar-tip" />
            </i>
          </div>

          <div class="row-foot">
            <span class="foot-item">
              <span class="foot-label">{{ t("capsule.passed") }}</span>
              <strong class="h-mono">{{ item.passed }}</strong>
              <span class="foot-unit">{{ unitOf(item) }}</span>
            </span>
            <span class="foot-item foot-remaining">
              <span class="foot-label">{{ t("capsule.remaining") }}</span>
              <strong class="h-mono">{{ item.remaining }}</strong>
              <span class="foot-unit">{{ unitOf(item) }}</span>
            </span>
          </div>
        </div>
      </div>

      <p v-if="startDateText" class="site-start">
        <span class="pulse-dot" />
        {{ startDateText }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.capsule {
  width: min(72rem, 100%);
  margin: 0 auto;
}

.card {
  padding: 1.25rem 1.4rem 1.35rem;
}

.kicker-icon {
  width: 0.9rem;
  height: 0.9rem;
  color: rgb(var(--h-violet));
}

.head {
  margin-bottom: 1.1rem;
}

.bars {
  display: grid;
  gap: 1.15rem;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
}

.row {
  min-width: 0;
  --tone: rgb(var(--h-cyan));
}

.row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}

.row-name {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--h-text-1);
  min-width: 0;
}

.dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--tone);
  box-shadow: 0 0 8px var(--tone);
  flex-shrink: 0;
}

/* 百分比单独成块：数字大、单位小，右对齐 */
.row-pct {
  display: inline-flex;
  align-items: baseline;
  gap: 0.1rem;
  flex-shrink: 0;
  color: var(--h-text-1);
  line-height: 1;
}

.row-pct strong {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-shadow: 0 0 14px color-mix(in srgb, var(--tone) 35%, transparent);
}

.row-pct em {
  font-style: normal;
  font-size: 0.64rem;
  font-weight: 600;
  color: var(--h-text-3);
}

.bar {
  position: relative;
  height: 0.42rem;
  border-radius: 999px;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  overflow: hidden;
}

.bar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background-image: linear-gradient(
    90deg,
    color-mix(in srgb, var(--tone) 55%, transparent),
    var(--tone)
  );
  box-shadow: 0 0 14px -3px var(--tone);
  min-width: 0.55rem;
  transition: width 0.9s linear;
}

.bar-tip {
  position: absolute;
  top: 50%;
  right: 0;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--tone);
  box-shadow: 0 0 10px var(--tone);
  transform: translate(0, -50%);
}

.row-foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.25rem 0.6rem;
  margin-top: 0.45rem;
  font-size: 0.68rem;
  color: var(--h-text-3);
}

.foot-item {
  display: inline-flex;
  align-items: baseline;
  gap: 0.25rem;
  white-space: nowrap;
}

.foot-label {
  opacity: 0.9;
}

.foot-item strong {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--h-text-1);
}

.foot-remaining strong {
  color: var(--h-text-2);
}

.foot-unit {
  opacity: 0.75;
}

.site-start {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 1.15rem 0 0;
  padding-top: 0.9rem;
  border-top: 1px solid var(--h-border);
  font-size: 0.78rem;
  color: var(--h-text-2);
}

.pulse-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: rgb(var(--h-lime));
  box-shadow: 0 0 10px rgb(var(--h-lime) / 0.9);
  animation: h-pulse 2.4s ease-out infinite;
  flex-shrink: 0;
}

/* 手机端：卡片收紧内边距，进度条固定单列，避免窄屏被挤成两行数字 */
@media (max-width: 560px) {
  .card {
    padding: 1.05rem 1.05rem 1.15rem;
  }

  .bars {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }

  .head {
    margin-bottom: 0.9rem;
  }

  .row-foot {
    font-size: 0.66rem;
  }

  .site-start {
    margin-top: 0.95rem;
    padding-top: 0.75rem;
    font-size: 0.74rem;
    line-height: 1.5;
    align-items: flex-start;
  }
}
</style>