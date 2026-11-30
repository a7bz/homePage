import { ref, onMounted, onUnmounted } from "vue";

export type CapsuleItem = {
  /** 稳定标识（用于 i18n），与展示语言无关 */
  tag: "day" | "week" | "month" | "year";
  name: string;
  /** 已度过 */
  passed: number;
  /** 剩余 */
  remaining: number;
  /** 百分比字符串（两位小数） */
  percentage: string;
  unit: string;
};

/** 时光胶囊标签 → i18n key（供各布局复用） */
export const capsuleNameKey: Record<string, string> = {
  day: "time.day",
  week: "time.week",
  month: "time.month",
  year: "time.year",
};

/** 单位 → i18n key */
export const capsuleUnitKey: Record<string, string> = {
  hours: "time.hours",
  days: "time.days",
};

export function useTimeCapsule() {
  const items = ref<CapsuleItem[]>([]);
  let timer: ReturnType<typeof setInterval> | undefined;

  function update() {
    const now = new Date();

    /* 今日：已过小时（同参考项目 dayjs startOf('day') 逻辑） */
    const dayPassed = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const dayRemaining = 24 - dayPassed;

    /* 本月 */
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const monthPassed = now.getDate() - 1 + dayPassed / 24;
    const monthRemaining = daysInMonth - monthPassed;

    /* 今年 */
    const yearStart = new Date(now.getFullYear(), 0, 1).getTime();
    const yearEnd = new Date(now.getFullYear() + 1, 0, 1).getTime();
    const yearPassedDays = (now.getTime() - yearStart) / 86400000;
    const yearTotalDays = (yearEnd - yearStart) / 86400000;
    const yearRemaining = yearTotalDays - yearPassedDays;

    /* 本周：周一为起始（同参考项目 (passed + 6) % 7） */
    const dayOfWeek = (now.getDay() + 6) % 7; // 周一=0 … 周日=6
    const weekPassed = dayOfWeek + dayPassed / 24;
    const weekRemaining = 7 - weekPassed;

    items.value = [
      {
        tag: "day",
        name: "今日",
        passed: Math.floor(dayPassed),
        remaining: Math.round(dayRemaining),
        percentage: ((dayPassed / 24) * 100).toFixed(2),
        unit: "hours",
      },
      {
        tag: "week",
        name: "本周",
        passed: Math.floor(weekPassed),
        remaining: Math.ceil(weekRemaining),
        percentage: ((weekPassed / 7) * 100).toFixed(2),
        unit: "days",
      },
      {
        tag: "month",
        name: "本月",
        passed: Math.floor(monthPassed),
        remaining: Math.ceil(monthRemaining),
        percentage: ((monthPassed / daysInMonth) * 100).toFixed(2),
        unit: "days",
      },
      {
        tag: "year",
        name: "今年",
        passed: Math.floor(yearPassedDays),
        remaining: Math.ceil(yearRemaining),
        percentage: ((yearPassedDays / yearTotalDays) * 100).toFixed(2),
        unit: "days",
      },
    ];
  }

  onMounted(() => {
    update();
    timer = setInterval(update, 1000);
  });
  onUnmounted(() => clearInterval(timer));

  return { items };
}
