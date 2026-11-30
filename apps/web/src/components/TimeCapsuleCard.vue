<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useClock } from "../composables/useClock";
import { useWeather } from "../composables/useWeather";
import WeatherIcon from "./WeatherIcon.vue";

const { t, locale } = useI18n();
const { time, date } = useClock();
const { weather, city, loading, locating, refresh } = useWeather();

/* 风向：8 方位，按语言输出（同参考项目高德语义） */
const WIND_ZH = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
const WIND_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

const windDir = computed(() => {
  const deg = weather.value?.windDeg;
  if (deg === null || deg === undefined) return "";
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  const label = locale.value === "zh" ? WIND_ZH[idx] : WIND_EN[idx];
  return locale.value === "zh" ? `${label}风` : label;
});

const windLevel = computed(() => weather.value?.windLevel ?? null);
</script>

<template>
  <div class="capsule">
    <div class="time">
      <div class="date">{{ date }}</div>
      <div class="clock">{{ time }}</div>
    </div>
    <div
      class="weather"
      :class="{ clickable: !loading }"
      :title="!loading ? t('weather.refresh') : undefined"
      @click="!loading && refresh()"
    >
      <template v-if="weather">
        <WeatherIcon :name="weather.icon" class="w-icon" />
        <span class="w-text">
          {{ city }} · {{ weather ? t(weather.labelKey) : "" }} {{ weather.temp }}°C
        </span>
        <span v-if="windDir || windLevel !== null" class="w-wind">
          &nbsp;{{ windDir }}&nbsp;≤&nbsp;{{ windLevel }}&nbsp;{{ t("weather.level") }}
        </span>
      </template>
      <span v-else-if="loading" class="w-text">
        {{ locating ? t("weather.locating") : t("weather.loading") }}
      </span>
      <span v-else class="w-text">{{ t("weather.error") }}</span>
    </div>
  </div>
</template>

<style scoped>
.capsule {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  gap: 0.6rem;

  .time {
    text-align: center;
    color: #fff;

    .date {
      font-size: 1rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .clock {
      margin-top: 0.45rem;
      font-family: "UnidreamLED", "JetBrains Mono", monospace;
      font-size: 3.25rem;
      font-weight: 400;
      letter-spacing: 2px;
      line-height: 1;
      color: #fff;
      text-shadow: 0 0 18px rgba(255, 255, 255, 0.35);
    }
  }

  .weather {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    max-width: 100%;
    color: rgba(255, 255, 255, 0.85);

    &.clickable {
      cursor: pointer;
      transition: opacity 0.3s;

      &:hover {
        opacity: 0.8;
      }
    }

    .w-icon {
      width: 1.4rem;
      height: 1.4rem;
      flex-shrink: 0;
    }

    .w-text {
      font-size: 0.95rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* 宽屏才显示风力信息（同参考项目 sm-hidden） */
    .w-wind {
      display: none;
      font-size: 0.9rem;
      opacity: 0.85;
      white-space: nowrap;
    }

    @media (min-width: 1080px) {
      .w-wind {
        display: inline;
      }
    }
  }
}
</style>
