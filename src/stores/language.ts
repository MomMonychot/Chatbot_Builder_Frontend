import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import {
  normalizeLocale as normalizeI18nLocale,
  setI18nLocale,
  type AppLocale,
} from "@/i18n";

export type UiLocale = AppLocale;

const normalizeLocale = (rawValue: unknown): UiLocale => {
  return normalizeI18nLocale(rawValue);
};

export const useLanguageStore = defineStore(
  "language",
  () => {
    const locale = ref<UiLocale>(setI18nLocale("en"));

    const isKhmer = computed(() => locale.value === "km");

    const setLocale = (rawValue: unknown) => {
      locale.value = normalizeLocale(rawValue);
    };

    const toggleLocale = () => {
      locale.value = locale.value === "km" ? "en" : "km";
    };

    watch(
      locale,
      (nextLocale) => {
        setI18nLocale(nextLocale);
      },
      { immediate: true },
    );

    return {
      locale,
      isKhmer,
      setLocale,
      toggleLocale,
    };
  },
  {
    persist: true,
  },
);
