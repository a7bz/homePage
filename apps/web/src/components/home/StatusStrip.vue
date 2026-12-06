<script setup lang="ts">
/**
 * 状态条：实时时钟 · 天气 · 建站天数
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useClock } from "../../composables/useClock";
import { useWeather } from "../../composables/useWeather";
import { settings } from "../../lib/settings";
import WeatherIcon from "../WeatherIcon.vue";

const { t, locale } = useI18n();
const { time, date, dayProgress } = useClock();
const { weather, city, loading, locating, refresh } = useWeather();

const WIND_ZH = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
const WIND_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

const windDir = computed(() => {
  const deg = weather.value?.windDeg;
  if (deg === null || deg === undefined) return "";
  const idx = Math.round(((((deg % 360) + 360) % 360) / 45)) % 8;
  const label = locale.value === "zh" ? WIND_ZH[idx] : WIND_EN[idx];
  return locale.value === "zh" ? `${label}风` : label;
});

const windLevel = computed(() => weather.value?.windLevel ?? null);

/** 建站天数 */
const siteDays = computed(() => {
  const raw = settings.siteStart?.trim();
  if (!raw) return null;
  const start = new Date(raw);
  if (Number.isNaN(start.getTime())) return null;
  const diff = Date.now() - start.getTime();
  if (diff < 0) return null;
  return Math.floor(diff / 86400000);
});

/** 当日进度条宽度 */
const dayWidth = computed(() => `${Math.min(100, Math.max(0, dayProgress.value)).toFixed(2)}%`);

const splitDate = computed(() => {
  const parts = date.value.split(" ").filter(Boolean);
  if (!parts.length) return { head: date.value, tail: "" };
  if (locale.value === "zh") {
    return { head: parts[0] ?? date.value, tail: parts.slice(1).join(" ") };
  }
  return {
    head: parts.slice(0, -1).join(" ") || date.value,
    tail: parts.at(-1) ?? "",
  };
});
</script>

<template>
  <section class="status-strip" data-reveal>
    <div class="h-panel strip">
      <!-- 时钟 -->
      <div class="cell clock-cell">
        <span class="cell-label">{{ t("status.time") }}</span>
        <span class="clock h-mono">{{ time }}</span>
        <span class="date">
          <span class="date-head">{{ splitDate.head }}</span>
          <span class="date-tail">{{ splitDate.tail }}</span>
        </span>
        <span class="progress">
          <i class="progress-bar" :style="{ width: dayWidth }" />
        </span>
      </div>

      <span class="divider" />

      <!-- 天气 -->
      <button
        type="button"
        class="cell weather-cell"
        :title="loading ? undefined : t('weather.refresh')"
        @click="!loading && refresh()"
      >
        <span class="cell-label">{{ t("status.weather") }}</span>
        <span class="weather-main">
          <WeatherIcon v-if="weather" :name="weather.icon" class="w-icon" />
          <span v-else class="w-icon skeleton" />
          <span class="w-text">
            <template v-if="weather">
              <strong>{{ weather.temp }}°</strong>
              <span class="w-sub">{{ city }} · {{ t(weather.labelKey) }}</span>
            </template>
            <template v-else>
              <strong class="w-temp">
                {{
                  locating
                    ? t("weather.locating")
                    : loading
                      ? t("weather.loading")
                      : t("weather.error")
                }}
              </strong>
            </template>
          </span>
          <span v-if="windDir || windLevel !== null" class="w-wind">
            {{ windDir }} {{ windLevel }} {{ t("weather.level") }}
          </span>
        </span>
      </button>

      <span class="divider" />

      <!-- 建站天数 -->
      <div class="cell age-cell">
        <span class="cell-label">{{ t("status.age") }}</span>
        <span class="age-main">
          <strong class="h-mono">{{ siteDays ?? "—" }}</strong>
          <span class="age-unit">
            {{ siteDays === null ? t("status.ageEmpty") : t("status.days") }}
          </span>
        </span>
        <span class="age-note">{{ settings.siteStart || t("status.ageEmpty") }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.status-strip {
  display: flex;
  justify-content: center;
}

.strip {
  width: min(58rem, 100%);
  display: flex;
  align-items: stretch;
  padding: 0.95rem 1.15rem;
}

.divider {
  width: 1px;
  margin: 0 1.1rem;
  background: linear-gradient(
    180deg,
    transparent,
    var(--h-border) 20%,
    var(--h-border) 80%,
    transparent
  );
}

.cell {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
  text-align: left;
  border: 0;
  background: transparent;
  font-family: inherit;
  color: inherit;
}

.cell-label {
  font-size: 0.63rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

/* ---------- 时钟 ---------- */
.clock {
  font-size: 1.7rem;
  font-weight: 700;
  line-height: 1;
  color: var(--h-text-1);
  text-shadow: 0 0 26px rgb(var(--h-cyan) / 0.45);
}

.date {
  display: flex;
  flex-direction: column;
  flex-shrink: 1;
  min-width: 0;
  font-size: 0.72rem;
  color: var(--h-text-3);
  line-height: 1.35;
}

.date-head {
  color: var(--h-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.date-tail {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress {
  position: relative;
  height: 3px;
  border-radius: 999px;
  background-color: var(--h-fill-1);
  overflow: hidden;
}

.progress-bar {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 999px;
  background-image: linear-gradient(90deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
  box-shadow: 0 0 12px rgb(var(--h-cyan) / 0.6);
  transition: width 1s linear;
}

/* ---------- 天气 ---------- */
.weather-cell {
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.weather-cell:hover {
  opacity: 0.82;
}

.weather-main {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.w-icon {
  width: 1.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  color: rgb(var(--h-cyan));
  filter: drop-shadow(0 0 10px rgb(var(--h-cyan) / 0.55));
}

.w-icon.skeleton {
  border-radius: 0.5rem;
  background: var(--h-fill-1);
  animation: h-pulse 1.6s ease-in-out infinite;
}

.w-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.w-text strong {
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.15;
  color: var(--h-text-1);
  font-variant-numeric: tabular-nums;
}

.w-text .w-temp {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--h-text-2);
}

.w-sub {
  font-size: 0.72rem;
  color: var(--h-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.w-wind {
  margin-left: auto;
  font-size: 0.7rem;
  color: var(--h-text-3);
  white-space: nowrap;
}

/* ---------- 天数 ---------- */
.age-main {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
}

.age-main strong {
  font-size: 1.7rem;
  font-weight: 700;
  line-height: 1;
  color: var(--h-text-1);
  text-shadow: 0 0 26px rgb(var(--h-violet) / 0.45);
}

.age-unit {
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.age-note {
  font-size: 0.68rem;
  color: var(--h-text-3);
  font-family: var(--font-mono);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 860px) {
  .strip {
    flex-wrap: wrap;
    gap: 0.9rem;
  }

  .divider {
    display: none;
  }

  .cell {
    flex: 1 1 45%;
  }

  .clock {
    font-size: 1.5rem;
  }
}

/* 手机端：时钟独占一行，天气/天数并排，避免三行堆叠吃掉首屏空间 */
@media (max-width: 560px) {
  .strip {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    padding: 0.9rem 1rem 1rem;
    gap: 0.85rem 1rem;
  }

  .clock-cell {
    grid-column: 1 / -1;
  }

  .cell {
    min-width: 0;
    gap: 0.32rem;
  }

  .clock {
    font-size: 1.4rem;
  }

  .weather-main {
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .w-icon {
    width: 1.4rem;
    height: 1.4rem;
  }

  .w-wind {
    margin-left: 0;
    flex-basis: 100%;
    padding-left: 0;
    font-size: 0.66rem;
  }

  .age-main strong {
    font-size: 1.45rem;
  }
}
</style>
