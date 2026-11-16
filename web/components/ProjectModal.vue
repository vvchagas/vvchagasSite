<script setup lang="ts">
import type { ResolvedProject } from "~/shared/projects";

const props = defineProps<{
  project: ResolvedProject | null;
  open: boolean;
}>();

const emit = defineEmits<{ (e: "close"): void }>();

const { t } = useLocale();
const { lock, unlock } = useScrollLock();
const dialogRef = ref<HTMLElement | null>(null);

function close() {
  emit("close");
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") close();
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      lock();
      document.addEventListener("keydown", onKeydown);
      nextTick(() => dialogRef.value?.focus());
    } else {
      unlock();
      document.removeEventListener("keydown", onKeydown);
    }
  },
);

onUnmounted(() => {
  document.removeEventListener("keydown", onKeydown);
  unlock();
});
</script>

<template>
  <Teleport to="body">
    <Transition :css="false" @leave="onMotionLeave">
      <div
        v-if="open && project"
        v-motion-fade
        class="project-modal-overlay"
        @mousedown.self="close"
      >
        <div
          ref="dialogRef"
          v-motion-pop
          class="project-modal tech-frame"
          role="dialog"
          aria-modal="true"
          :aria-label="project.title"
          tabindex="-1"
        >
          <button
            v-motion-spin-in
            type="button"
            class="project-modal__close interactive-border border transition-all duration-300 active:scale-95"
            :aria-label="t('common.close')"
            @click="close"
          >
            <span aria-hidden="true" class="material-symbols-outlined">close</span>
          </button>

          <div class="flex items-start justify-between gap-4 pr-10">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
                {{ project.tag }}
              </p>
              <h2 class="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{{ project.title }}
              <span aria-hidden="true" class="material-symbols-outlined ml-2">{{ project.icon }}</span>
              </h2>
            </div>
          </div>

          <p class="mt-5 text-sm leading-7 text-muted sm:text-base sm:leading-8">
            {{ project.longDescription }}
          </p>

          <ul class="mt-5 grid gap-2 text-sm text-muted sm:grid-cols-2">
            <li v-for="highlight in project.highlights" :key="highlight" class="flex gap-2">
              <span aria-hidden="true" class="material-symbols-outlined text-base text-emerald-600">check</span>
              {{ highlight }}
            </li>
          </ul>

          <div class="mt-6">
            <p class="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">{{ t('portfolio.technologies') }}</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <span v-for="tech in project.stack" :key="tech" class="stack-badge border border-violet-500/40 bg-violet-950/80 text-violet-200">{{ tech }}</span>
            </div>
          </div>

          <div class="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              v-if="project.githubUrl"
              :href="project.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="cta-secondary min-h-11 border-violet-500/50 px-4 text-xs hover:bg-violet-600/15 hover:shadow-violet-500/20 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path
                  d="M12 .5C5.73.5.5 5.73.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.03 1.78 2.71 1.26 3.37.97.1-.75.4-1.26.73-1.55-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.77.12 3.06.74.8 1.18 1.83 1.18 3.09 0 4.43-2.7 5.4-5.28 5.69.42.36.78 1.07.78 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
                />
              </svg>
              <span>{{ t('portfolio.viewGithub') }}</span>
            </a>

            <NuxtLink
              :to="{ path: '/contato', query: { projeto: project.title } }"
              class="cta-primary min-h-11 border-violet-500/50 px-4 text-xs hover:bg-violet-600/15 hover:shadow-violet-500/20 sm:text-sm"
              @click="close"
            >
              <span>{{ t('portfolio.wantSimilar') }}</span>
              <span aria-hidden="true" class="material-symbols-outlined text-base">chat</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.project-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background-color: rgb(var(--bg) / .55);backdrop-filter: blur(8px);
}

/* md+: o blur escolhido, mas com raio pequeno, só onde há GPU/tela para isso
   e desligado se o sistema pedir menos transparência. */
@media (min-width: 768px) and (prefers-reduced-transparency: no-preference) {
  .project-modal-overlay {
    background: rgb(var(--bg) / 0.9);
    backdrop-filter: blur(4px);
  }
}

.project-modal {
  position: relative;
  width: 100%;
  max-width: 38rem;
  max-height: 100vh;
  overflow-y: auto;
  border-radius: .25rem;
  border: 1px solid rgb(139 92 246 / 0.5);
  --frame-accent: rgb(139 92 246);
  background: rgb(var(--surface));
  color: rgb(var(--fg));
  padding: 1.5rem;
  overflow: hidden;
}

@media (min-width: 640px) {
  .project-modal {
    padding: 2rem 2.25rem;
    max-width: 42rem;
  }
}

/* Regra para telas médias e desktops: expande lateralmente para leitura confortável */
@media (min-width: 768px) {
  .project-modal {
    width: 90%;
    max-width: 52rem;
    padding: 2.5rem 3rem;
    border-radius: .25rem;
  }
}

.project-modal__close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: .25rem;
  background: rgb(var(--bg) / 0.6);
  color: rgb(var(--fg));
}

.stack-badge {
  border-radius: .25rem;
  padding: 0.35rem 0.85rem;
  font-size: 0.75rem;
  font-weight: 700;
}

::-webkit-scrollbar {
  background-color: rgb(var(--bg));
  width: 8px;
  border-radius: .25rem;
}
::-webkit-scrollbar-thumb {
  background-color: rgb(var(--muted) / 0.3);
  border-radius: .25rem;
}
</style>
