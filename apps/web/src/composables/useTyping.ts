import { onMounted, onUnmounted, ref, watch, type MaybeRefOrGetter, toValue } from "vue";

export function useTyping(
  phrases: MaybeRefOrGetter<string[]>,
  opts?: { type?: number; erase?: number; hold?: number },
) {
  const typeSpeed = opts?.type ?? 120;
  const eraseSpeed = opts?.erase ?? 60;
  const hold = opts?.hold ?? 1800;

  const text = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const list = toValue(phrases);
    const current = list[phraseIndex] ?? "";
    if (!deleting) {
      charIndex++;
      text.value = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        timer = setTimeout(tick, hold);
        return;
      }
      timer = setTimeout(tick, typeSpeed);
    } else {
      charIndex--;
      text.value = current.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % Math.max(list.length, 1);
        timer = setTimeout(tick, typeSpeed);
        return;
      }
      timer = setTimeout(tick, eraseSpeed);
    }
  }

  function start() {
    clearTimeout(timer);
    charIndex = 0;
    phraseIndex = 0;
    deleting = false;
    text.value = "";
    timer = setTimeout(tick, typeSpeed);
  }

  onMounted(start);
  onUnmounted(() => clearTimeout(timer));
  watch(
    () => toValue(phrases).join("|"),
    () => start(),
  );

  return { text };
}
