import { createI18n } from "vue-i18n";
import en from "./messages/en";
import km from "./messages/km";

export type AppLocale = "en" | "km";

const LOCALE_STORAGE_KEY = "language";

export const normalizeLocale = (rawValue: unknown): AppLocale => {
  const normalized = String(rawValue ?? "").trim().toLowerCase();
  return normalized === "km" ? "km" : "en";
};

const readInitialLocale = (): AppLocale => {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const rawStoredValue = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (!rawStoredValue) {
      return "en";
    }
    const parsed = JSON.parse(rawStoredValue);
    return normalizeLocale(parsed?.locale);
  } catch {
    return "en";
  }
};

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: readInitialLocale(),
  fallbackLocale: "en",
  messages: {
    en,
    km,
  },
});

export const setI18nLocale = (rawValue: unknown): AppLocale => {
  const locale = normalizeLocale(rawValue);
  i18n.global.locale.value = locale;

  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }

  return locale;
};

export const translate = (
  key: string,
  params?: Record<string, unknown>,
): string => i18n.global.t(key, params ?? {});
