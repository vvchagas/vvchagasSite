import { computed, onMounted, onUnmounted, ref, watch, type Ref } from "vue";

export function useTypewriterCycle(
  texts: Ref<string[]> | string[],
  holdMs = 3000,
  pauseAfterEraseMs = 1000,
  typeSpeedMs = 55,
  eraseSpeedMs = 28,
) {
  const list = computed(() => (Array.isArray(texts) ? texts : texts.value));

  // No servidor (SSR), inicia com o primeiro texto completo para SEO e acessibilidade
  const displayed = ref(list.value[0] ?? "");
  const activeIndex = ref(0);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let isMounted = false;

  function clear() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function startCycle() {
    clear();
    const fullText = list.value[activeIndex.value] ?? "";
    let charIndex = 0;
    displayed.value = "";

    function typeStep() {
      if (!isMounted) return;
      if (charIndex < fullText.length) {
        charIndex++;
        displayed.value = fullText.slice(0, charIndex);
        timer = setTimeout(typeStep, typeSpeedMs);
      } else {
        timer = setTimeout(startErase, holdMs);
      }
    }

    typeStep();
  }

  function startErase() {
    clear();
    const fullText = displayed.value;
    let charIndex = fullText.length;

    function eraseStep() {
      if (!isMounted) return;
      if (charIndex > 0) {
        charIndex--;
        displayed.value = fullText.slice(0, charIndex);
        timer = setTimeout(eraseStep, eraseSpeedMs);
      } else {
        timer = setTimeout(() => {
          if (!isMounted) return;
          activeIndex.value = (activeIndex.value + 1) % Math.max(list.value.length, 1);
          startCycle();
        }, pauseAfterEraseMs);
      }
    }

    eraseStep();
  }

  onMounted(() => {
    isMounted = true;
    timer = setTimeout(() => {
      startCycle();
    }, 400);
  });

  watch(
    () => list.value,
    () => {
      if (!isMounted) return;
      clear();
      activeIndex.value = 0;
      startCycle();
    },
    { deep: true },
  );

  onUnmounted(() => {
    isMounted = false;
    clear();
  });

  return {
    displayed,
    activeIndex,
  };
}

export default useTypewriterCycle;
