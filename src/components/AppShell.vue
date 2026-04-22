<!-- File: src/components/AppShell.vue | Purpose: AppShell reusable UI component. -->
<template>
  <section
    class="box-border flex h-screen flex-col overflow-hidden bg-[linear-gradient(150deg,var(--shell-bg-start),var(--shell-bg-end))] p-2.5 max-[768px]:p-2"
  >
    <header
      class="mb-2.5 grid grid-cols-[70px_minmax(0,1fr)] items-center gap-0 max-[980px]:mb-1.5 max-[980px]:grid-cols-[56px_minmax(0,1fr)] max-[980px]:gap-2 max-[768px]:mb-1 max-[768px]:grid-cols-[52px_minmax(0,1fr)]"
    >
      <div
        class="flex w-[70px] items-center justify-start px-2.5 py-0 max-[980px]:w-auto max-[980px]:justify-center max-[980px]:pr-1.5 max-[980px]:pl-0 max-[768px]:w-[52px] max-[768px]:justify-start max-[768px]:p-0"
      >
        <img
          src="/logo.png"
          alt="FSA logo"
          class="h-[50px] w-[50px] rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.15)] max-[768px]:h-[42px] max-[768px]:w-[42px]"
        />
      </div>

      <div
        class="relative z-20 flex min-w-0 w-full items-center justify-between gap-3 max-[980px]:overflow-visible max-[768px]:w-full max-[768px]:min-w-0 max-[768px]:justify-between max-[768px]:gap-2"
      >
        <p
          class="m-0 min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1rem,2vw,1.35rem)] font-bold tracking-[0.01em] text-[#f1c259] max-[768px]:order-0 max-[768px]:max-w-[calc(100%-112px)] max-[768px]:text-[1.01rem] max-[560px]:max-w-[calc(100%-102px)]"
          :style="{ fontFamily: brandFontFamily }"
        >
          <span class="max-[768px]:hidden">{{ brandLabel }}</span>
          <span class="hidden max-[768px]:inline">{{ brandLabelMobile }}</span>
        </p>
        <div class="inline-flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-[0.45rem] rounded-xl border border-white bg-black/15 px-[1.05rem] text-[0.95rem] font-bold leading-none text-white transition-colors duration-150 hover:border-green-50 hover:bg-black/25 max-[980px]:min-h-9 max-[980px]:px-[0.95rem] max-[980px]:text-[0.92rem] max-[980px]:gap-[0.38rem] max-[768px]:min-h-9 max-[768px]:px-[0.85rem] max-[768px]:text-[0.92rem] max-[768px]:gap-[0.38rem] max-[560px]:min-h-[34px] max-[560px]:px-[0.72rem] max-[560px]:text-[0.88rem] max-[560px]:gap-[0.34rem]"
            :aria-label="loginLabel"
          >
            <AppIcon name="profile" size="sm" />
            <span class="leading-none">{{ loginLabel }}</span>
          </button>
          <button
            type="button"
            class="hidden h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-white bg-black/15 text-white hover:bg-black/25"
            :aria-label="loginLabel"
          >
            <AppIcon name="profile" size="md" />
          </button>
        </div>
      </div>
    </header>

    <div class="grid min-h-0 flex-1 grid-cols-[110px_minmax(0,1fr)] max-[980px]:grid-cols-1 max-[980px]:grid-rows-[auto_minmax(0,1fr)] max-[980px]:content-start">
      <AppSidebar :show-login="false" />
      <slot />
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
import { useI18n } from "vue-i18n";
import AppSidebar from "./AppSidebar.vue";
import AppIcon from "./ui/AppIcon.vue";
import { useLanguageStore } from "@/stores/language";

const languageStore = useLanguageStore();
const { t } = useI18n();

const brandLabel = computed(() => t("app.brand.full"));

const brandLabelMobile = computed(() => t("app.brand.mobile"));

const loginLabel = computed(() => t("common.logIn"));

const brandFontFamily = computed(() =>
  languageStore.locale === "km"
    ? '"Khmer Moul", "Khmer OS Muol", "Khmer OS Muol Light", "Khmer OS Siemreap", "Khmer OS Battambang", "Battambang", "Noto Sans Khmer", sans-serif'
    : "var(--app-font-family)",
);

watchEffect(() => {
  document.documentElement.lang = languageStore.locale;
});
</script>
