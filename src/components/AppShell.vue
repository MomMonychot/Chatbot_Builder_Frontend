<!-- File: src/components/AppShell.vue | Purpose: AppShell reusable UI component. -->
<template>
  <section
    class="box-border flex h-screen flex-col overflow-hidden bg-[linear-gradient(150deg,var(--shell-bg-start),var(--shell-bg-end))] max-[768px]:p-2"
  >
    <div
      class="grid min-h-0 flex-1 bg-white max-[768px]:grid-cols-1 max-[768px]:grid-rows-[auto_minmax(0,1fr)] max-[768px]:content-start"
      :class="shellGridClass"
    >
      <AppSidebar :show-login="true" />
      <div class="relative z-0 h-full min-h-0 min-w-0 overflow-hidden bg-white">
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * Purpose: Provide shared application shell (header + sidebar + content slot).
 * Used by: Main feature pages (Chat, Dataset, DataList, Dataform, Training, Model).
 * Created for: Avoid duplicating shell layout code in each page.
 */
import { computed, watchEffect } from "vue";
import AppSidebar from "./AppSidebar.vue";
import { useLanguageStore } from "@/stores/language";
import { useNavStore } from "@/stores/navigation";

const languageStore = useLanguageStore();
const navStore = useNavStore();

const shellGridClass = computed(() =>
  navStore.sidebarCollapsed
    ? "grid-cols-[72px_minmax(0,1fr)]"
    : "grid-cols-[228px_minmax(0,1fr)]",
);

watchEffect(() => {
  document.documentElement.lang = languageStore.locale;
});
</script>
