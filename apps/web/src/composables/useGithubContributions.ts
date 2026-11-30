import { computed, ref } from "vue";

/** 单日贡献数据 */
export type ContributionDay = {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  /** 0-4，用于配色 */
  level: number;
};

/** 按周分组（周日为一周起点，与 GitHub 一致） */
export type ContributionWeek = ContributionDay[];

export type ContributionStats = {
  total: number;
  activeDays: number;
  maxDay: number;
  /** 活跃率（0-100 整数） */
  rate: number;
};

const API_BASE = "https://github-contributions-api.jogruber.de/v4";

/** 缓存有效期：30 分钟内重复打开弹窗不再请求 */
const CACHE_TTL = 30 * 60 * 1000;

/* ------------------------------------------------------------
 * 模块级状态：弹窗关闭/重新打开、甚至路由切换后都复用同一份数据，
 * 避免每次打开都重新请求。
 * ---------------------------------------------------------- */
const days = ref<ContributionDay[]>([]);
const loading = ref(false);
const error = ref(false);
const loaded = ref(false);
/** 当前数据归属的用户名，用于判断缓存是否仍然有效 */
const currentUser = ref("");
let loadedAt = 0;
/** 进行中的请求，避免并发重复拉取 */
let inflight: Promise<void> | null = null;
/** 请求序号：用于丢弃过期请求的回写（如请求期间切换了用户） */
let requestSeq = 0;

/** 贡献数 → 等级（同 GitHub 官方分档） */
export function contributionLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

/** 本地日期 → YYYY-MM-DD（避免 toISOString 的时区偏移） */
function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * 把贡献数据补齐成「完整周」的二维数组：
 * 起点为最近一年前所在周的周日，终点为今天所在周的周六。
 */
export function organizeByWeeks(days: ContributionDay[], today = new Date()): ContributionWeek[] {
  const map = new Map(days.map((d) => [d.date, d]));

  const start = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  start.setDate(start.getDate() - start.getDay()); // 回退到周日

  const end = new Date(today);
  end.setDate(end.getDate() + (6 - end.getDay())); // 前进到周六

  const weeks: ContributionWeek[] = [];
  let week: ContributionDay[] = [];
  for (const cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
    const date = toKey(cur);
    week.push(map.get(date) ?? { date, count: 0, level: 0 });
    if (cur.getDay() === 6) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) {
      const last = new Date(week[week.length - 1].date);
      last.setDate(last.getDate() + 1);
      week.push({ date: toKey(last), count: 0, level: 0 });
    }
    weeks.push(week);
  }
  return weeks;
}

export function contributionStats(days: ContributionDay[]): ContributionStats {
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;
  const maxDay = days.reduce((max, d) => (d.count > max ? d.count : max), 0);
  return {
    total,
    activeDays,
    maxDay,
    rate: days.length ? Math.round((activeDays / days.length) * 100) : 0,
  };
}

/** 共用的派生数据（模块级，避免重复计算） */
const weeks = computed(() => (days.value.length ? organizeByWeeks(days.value) : []));
const stats = computed(() => contributionStats(days.value));

async function fetchContributions(name: string) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(name)}?y=last`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`contributions failed: ${res.status}`);

  const data = (await res.json()) as {
    contributions?: { date?: unknown; count?: unknown }[];
  };
  const list = (data.contributions ?? [])
    .map((item) => {
      const date = typeof item.date === "string" ? item.date : "";
      const count = typeof item.count === "number" ? item.count : 0;
      return { date, count, level: contributionLevel(count) };
    })
    .filter((d) => d.date);

  if (!list.length) throw new Error("empty contributions");
  return list;
}

/**
 * 读取（必要时拉取）指定用户的贡献数据。
 * @param force 忽略缓存强制刷新
 */
export async function loadContributions(username: string, force = false): Promise<void> {
  const name = username.trim();

  if (!name) {
    currentUser.value = "";
    days.value = [];
    loaded.value = false;
    error.value = false;
    return;
  }

  const cacheValid =
    currentUser.value === name && loaded.value && Date.now() - loadedAt < CACHE_TTL;
  if (cacheValid && !force) return;

  // 同一用户已有请求在跑，直接复用
  if (inflight && currentUser.value === name) return inflight;

  // 切换了用户：先清掉旧数据，避免加载期间显示上一个人的图表
  if (currentUser.value !== name) {
    days.value = [];
    loaded.value = false;
  }

  currentUser.value = name;
  loading.value = true;
  error.value = false;

  const seq = ++requestSeq;

  inflight = (async () => {
    try {
      const list = await fetchContributions(name);
      if (seq !== requestSeq) return;
      days.value = list;
      loaded.value = true;
      loadedAt = Date.now();
    } catch {
      if (seq !== requestSeq) return;
      days.value = [];
      loaded.value = false;
      error.value = true;
    } finally {
      // 只有最新一次请求才允许收尾，避免旧请求清掉新请求的状态
      if (seq === requestSeq) {
        loading.value = false;
        inflight = null;
      }
    }
  })();

  return inflight;
}

export function useGithubContributions(username: () => string) {
  /** 打开弹窗时调用；命中缓存则立即返回，不会闪加载态 */
  const load = () => loadContributions(username());
  /** 失败重试 / 手动刷新 */
  const refresh = () => loadContributions(username(), true);

  return { days, weeks, stats, loading, error, loaded, load, refresh };
}
