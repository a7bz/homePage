import { onMounted, ref, watch } from "vue";
import { i18n } from "../i18n";

interface Quote {
  text: string;
  from: string;
}

/** 中文：一言（文学 / 诗词 / 哲学） */
async function fetchZhQuote(): Promise<Quote> {
  const res = await fetch("https://v1.hitokoto.cn/?c=d&c=i&c=k");
  if (!res.ok) throw new Error("hitokoto failed");
  const data = (await res.json()) as { hitokoto?: string; from?: string };
  if (!data.hitokoto) throw new Error("hitokoto empty");
  return { text: data.hitokoto, from: data.from ?? "" };
}

/** 英文：一言没有英文语料，改用 DummyJSON 的英文名言（支持 CORS，无需 key） */
async function fetchEnQuote(): Promise<Quote> {
  const res = await fetch("https://dummyjson.com/quotes/random");
  if (!res.ok) throw new Error("quote failed");
  const data = (await res.json()) as { quote?: string; author?: string };
  if (!data.quote) throw new Error("quote empty");
  return { text: data.quote, from: data.author ?? "" };
}

export function useHitokoto() {
  const text = ref("");
  const from = ref("");
  let requestId = 0;

  async function fetchOne() {
    const id = ++requestId;
    const zh = i18n.global.locale.value === "zh";
    try {
      const quote = zh ? await fetchZhQuote() : await fetchEnQuote();
      if (id !== requestId) return;
      text.value = quote.text;
      from.value = quote.from;
    } catch {
      if (id !== requestId) return;
      text.value = i18n.global.t("hitokoto.fallback");
      from.value = "";
    }
  }

  onMounted(fetchOne);

  // 切换语言后按新语种重新拉取；requestId 用于丢弃切换前发出的旧请求
  watch(i18n.global.locale, () => {
    text.value = "";
    from.value = "";
    void fetchOne();
  });

  return { text, from, refresh: fetchOne };
}
