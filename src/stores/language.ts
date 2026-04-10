import { computed, ref } from "vue";
import { defineStore } from "pinia";

export type UiLocale = "en" | "km";

const normalizeLocale = (rawValue: unknown): UiLocale => {
  const normalized = String(rawValue ?? "").trim().toLowerCase();
  return normalized === "km" ? "km" : "en";
};

export const useLanguageStore = defineStore(
  "language",
  () => {
    const locale = ref<UiLocale>("en");

    const isKhmer = computed(() => locale.value === "km");

    const setLocale = (rawValue: unknown) => {
      locale.value = normalizeLocale(rawValue);
    };

    const toggleLocale = () => {
      locale.value = locale.value === "km" ? "en" : "km";
    };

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

