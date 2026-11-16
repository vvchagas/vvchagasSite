<template>
  <div class="pt-header" :class="{ 'pb-20 sm:pb-0': showQuickBar }">
    <NuxtPage />
  </div>

  
</template>

<script setup lang="ts">
import { computed, nextTick, watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const showQuickBar = computed(() => route.path !== "/messages");

const { reset: resetScrollLock } = useScrollLock();

const { $lenis } = useNuxtApp();

watch(
  () => route.fullPath,
  async () => {
    resetScrollLock();
    await nextTick();
    $lenis?.start();
    $lenis?.scrollTo(0, { immediate: true });
  },
);
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  overflow-x: clip;
}

html.lenis, html.lenis body {
  height: auto;
}

.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}

.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}

.lenis.lenis-stopped {
  overflow: hidden;
}

.lenis.lenis-scrolling iframe {
  pointer-events: none;
}
</style>
