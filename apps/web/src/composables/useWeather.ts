import { onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { settings } from "../lib/settings";

export type Weather = {
  temp: number;
  code: number;
  /** i18n key for the weather condition label */
  labelKey: string;
  icon: string;
  tempMax: number;
  tempMin: number;
  city: string;
  /** 风向角度（0=北，90=东），组件侧按语言格式化 */
  windDeg: number | null;
  /** 风力级别（蒲福风级，0-12） */
  windLevel: number | null;
};

const WMO: Record<number, { key: string; icon: string }> = {
  0: { key: "weather.clear", icon: "sun" },
  1: { key: "weather.mainlyClear", icon: "sun" },
  2: { key: "weather.partlyCloudy", icon: "cloud-sun" },
  3: { key: "weather.overcast", icon: "cloud" },
  45: { key: "weather.fog", icon: "cloud" },
  48: { key: "weather.rime", icon: "cloud" },
  51: { key: "weather.drizzle", icon: "rain" },
  53: { key: "weather.drizzle", icon: "rain" },
  55: { key: "weather.drizzle", icon: "rain" },
  56: { key: "weather.drizzle", icon: "rain" },
  57: { key: "weather.drizzle", icon: "rain" },
  61: { key: "weather.rainLight", icon: "rain" },
  63: { key: "weather.rain", icon: "rain" },
  65: { key: "weather.rainHeavy", icon: "rain" },
  66: { key: "weather.rainLight", icon: "rain" },
  67: { key: "weather.rainHeavy", icon: "rain" },
  71: { key: "weather.snowLight", icon: "snow" },
  73: { key: "weather.snow", icon: "snow" },
  75: { key: "weather.snowHeavy", icon: "snow" },
  77: { key: "weather.snowLight", icon: "snow" },
  80: { key: "weather.showers", icon: "rain" },
  81: { key: "weather.showers", icon: "rain" },
  82: { key: "weather.showersViolent", icon: "rain" },
  85: { key: "weather.snowShowers", icon: "snow" },
  86: { key: "weather.snowShowers", icon: "snow" },
  95: { key: "weather.thunderstorm", icon: "storm" },
  96: { key: "weather.thunderstorm", icon: "storm" },
  99: { key: "weather.thunderstorm", icon: "storm" },
};

/** 风速（km/h）→ 蒲福风级 */
function beaufort(kmh: number): number {
  const table = [1, 5, 11, 19, 28, 38, 49, 61, 74, 88, 102, 117];
  let level = 0;
  while (level < table.length && kmh >= table[level]) level++;
  return level;
}

type Coords = { latitude: number; longitude: number; city: string };

async function getJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : (v as number);
  return Number.isFinite(n) ? n : null;
};
const str = (v: unknown) => (typeof v === "string" && v ? v : "");

async function locateByBrowser(): Promise<Coords | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return null;
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          city: "",
        }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 600000 },
    );
  });
}

async function locateByIp(): Promise<Coords | null> {
  const providers: Array<() => Promise<Coords | null>> = [
    // 1) 第三方 IP 库（城市级，实测对 IPv6 更准）
    async () => {
      const d = await getJson("https://get.geojs.io/v1/ip/geo.json");
      if (!d) return null;
      const lat = num(d.latitude);
      const lon = num(d.longitude);
      if (lat === null || lon === null) return null;
      return { latitude: lat, longitude: lon, city: str(d.city) || str(d.region) };
    },
    async () => {
      const d = await getJson("https://ipwho.is/");
      if (!d || d.success === false) return null;
      const lat = num(d.latitude);
      const lon = num(d.longitude);
      if (lat === null || lon === null) return null;
      return { latitude: lat, longitude: lon, city: str(d.city) || str(d.region) };
    },
    async () => {
      const d = await getJson("https://ipinfo.io/json");
      if (!d) return null;
      const loc = str(d.loc).split(",");
      const lat = num(loc[0]);
      const lon = num(loc[1]);
      if (lat === null || lon === null) return null;
      return { latitude: lat, longitude: lon, city: str(d.city) || str(d.region) };
    },
    // 2) 兜底：自己的后端（Cloudflare Workers 自带访客地理，零第三方依赖）
    async () => {
      const d = await getJson(`${import.meta.env.VITE_API_BASE ?? "/api"}/geo`);
      if (!d || d.found === false) return null;
      const lat = num(d.latitude);
      const lon = num(d.longitude);
      if (lat === null || lon === null) return null;
      return { latitude: lat, longitude: lon, city: str(d.city) || str(d.region) };
    },
  ];

  for (const provider of providers) {
    const result = await provider();
    if (result) return result;
  }
  return null;
}

// 反向地理编码：浏览器定位只有经纬度，用免费服务反查城市名
async function reverseCity(lat: number, lon: number, lang: string): Promise<string> {
  const providers: Array<() => Promise<Record<string, unknown> | null>> = [
    () =>
      getJson(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang}`,
      ),
    () =>
      getJson(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=${lang}&zoom=10`,
      ),
  ];
  for (const provider of providers) {
    const d = await provider();
    if (!d) continue;
    const city =
      str(d.city) ||
      str(d.locality) ||
      str(d.principalSubdivision) ||
      str((d.address as Record<string, unknown>)?.city) ||
      str((d.address as Record<string, unknown>)?.town) ||
      str((d.address as Record<string, unknown>)?.county);
    if (city) return city;
  }
  return "";
}

export function useWeather() {
  const { locale } = useI18n();
  const weather = ref<Weather | null>(null);
  const loading = ref(true);
  const error = ref(false);
  const city = ref(settings.location);
  const locating = ref(false);

  async function resolveCoords(): Promise<Coords> {
    const source = settings.weatherSource;

    if (source === "config") {
      return { latitude: settings.latitude, longitude: settings.longitude, city: settings.location };
    }

    if (source === "browser") {
      locating.value = true;
      const browser = await locateByBrowser();
      locating.value = false;
      if (browser) {
        const name = await reverseCity(browser.latitude, browser.longitude, locale.value);
        return { ...browser, city: name || settings.location };
      }
      // 用户拒绝/不支持 → 回退到 IP
    }

    const ip = await locateByIp();
    if (ip) return ip;

    return { latitude: settings.latitude, longitude: settings.longitude, city: settings.location };
  }

  async function fetchWeather() {
    loading.value = true;
    error.value = false;
    try {
      const coords = await resolveCoords();
      city.value = coords.city || settings.location;

      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", String(coords.latitude));
      url.searchParams.set("longitude", String(coords.longitude));
      url.searchParams.set(
        "current",
        "temperature_2m,weather_code,wind_direction_10m,wind_speed_10m",
      );
      url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min");
      url.searchParams.set("timezone", "auto");

      const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error("weather failed");
      const data = (await res.json()) as {
        current: {
          temperature_2m: number;
          weather_code: number;
          wind_direction_10m?: number;
          wind_speed_10m?: number;
        };
        daily: { temperature_2m_max: number[]; temperature_2m_min: number[] };
      };
      const code = data.current.weather_code;
      const meta = WMO[code] ?? { key: "weather.unknown", icon: "cloud" };
      weather.value = {
        temp: Math.round(data.current.temperature_2m),
        code,
        labelKey: meta.key,
        icon: meta.icon,
        tempMax: Math.round(data.daily.temperature_2m_max[0]),
        tempMin: Math.round(data.daily.temperature_2m_min[0]),
        city: city.value,
        windDeg:
          typeof data.current.wind_direction_10m === "number"
            ? data.current.wind_direction_10m
            : null,
        windLevel:
          typeof data.current.wind_speed_10m === "number"
            ? beaufort(data.current.wind_speed_10m)
            : null,
      };
    } catch {
      error.value = true;
    } finally {
      loading.value = false;
    }
  }

  onMounted(fetchWeather);
  /* 切换语言后城市名与手动兜底文案会变，重新取一次天气。 */
  watch(locale, () => {
    city.value = settings.location;
    void fetchWeather();
  });
  return { weather, loading, error, city, locating, refresh: fetchWeather };
}
