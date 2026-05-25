<template>
  <div
    ref="rootRef"
    class="auth-language-picker"
    :class="{
      'auth-language-picker--plain': isPlainVariant,
      'auth-language-picker--panel': isPanelVariant,
    }"
  >
    <span v-if="!isPanelVariant" class="auth-language-picker__label">
      {{ t("navigation.language") }}
    </span>

    <button
      type="button"
      class="auth-language-picker__trigger"
      :class="{
        'is-open': isOpen,
        'auth-language-picker__trigger--plain': isPlainVariant,
        'auth-language-picker__trigger--panel': isPanelVariant,
      }"
      :aria-expanded="isOpen ? 'true' : 'false'"
      aria-haspopup="listbox"
      @click="toggleMenu"
    >
      <span class="auth-language-picker__current-wrap">
        <span aria-hidden="true" class="auth-language-picker__flag">
          {{ currentLocaleOption.flag }}
        </span>
        <span class="auth-language-picker__current">{{ currentLocaleOption.label }}</span>
      </span>
      <AppIcon name="chevron-down" size="sm" />
    </button>

    <div
      v-if="isOpen"
      class="auth-language-picker__menu"
      :class="{
        'auth-language-picker__menu--plain': isPlainVariant,
        'auth-language-picker__menu--panel': isPanelVariant,
      }"
      role="listbox"
      :aria-label="t('navigation.language')"
    >
      <button
        v-for="option in localeOptions"
        :key="`auth-language-${option.value}`"
        type="button"
        class="auth-language-picker__option"
        :class="{ active: option.value === languageStore.locale }"
        :aria-selected="option.value === languageStore.locale ? 'true' : 'false'"
        @click="selectLocale(option.value)"
      >
        <span class="auth-language-picker__option-copy">
          <span aria-hidden="true" class="auth-language-picker__flag">
            {{ option.flag }}
          </span>
          <span>{{ option.label }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "@/components/ui/AppIcon.vue";
import { useClickOutside } from "@/composables/useClickOutside";
import { useLanguageStore } from "@/stores/language";

const props = defineProps({
  variant: {
    type: String,
    default: "default",
  },
});

const { t } = useI18n();
const languageStore = useLanguageStore();

const rootRef = ref(null);
const isOpen = ref(false);
const normalizedVariant = computed(() => String(props.variant || "").trim().toLowerCase());
const isPanelVariant = computed(() => normalizedVariant.value === "panel");
const isPlainVariant = computed(() =>
  normalizedVariant.value === "plain" || normalizedVariant.value === "panel",
);

const localeOptions = computed(() => [
  {
    value: "en",
    label: "English",
    flag: "🇺🇸",
  },
  {
    value: "km",
    label: "ភាសាខ្មែរ",
    flag: "🇰🇭",
  },
]);

const currentLocaleOption = computed(
  () =>
    localeOptions.value.find((option) => option.value === languageStore.locale) ||
    localeOptions.value[0],
);

const toggleMenu = () => {
  isOpen.value = !isOpen.value;
};

const selectLocale = (nextLocale) => {
  languageStore.setLocale(nextLocale);
  isOpen.value = false;
};

useClickOutside(
  () => rootRef.value,
  () => {
    isOpen.value = false;
  },
  {
    isActive: () => isOpen.value,
  },
);
</script>

<style scoped>
.auth-language-picker {
  position: relative;
  display: flex;
  min-width: 176px;
  flex-direction: column;
  gap: 0.45rem;
}

.auth-language-picker--plain {
  min-width: 0;
  width: 12rem;
  min-width: 12rem;
  max-width: 12rem;
  flex-direction: row;
  align-items: center;
  gap: 0.45rem;
}

.auth-language-picker--panel {
  width: auto;
  min-width: 0;
  max-width: none;
}

.auth-language-picker__label {
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.3;
}

.auth-language-picker--plain .auth-language-picker__label {
  color: #64748b;
  font-size: 0.92rem;
  font-weight: 500;
  white-space: nowrap;
  flex: 0 0 5.15rem;
  min-width: 5.15rem;
}

.auth-language-picker--panel .auth-language-picker__label {
  color: rgba(255, 255, 255, 0.78);
  flex: 0 0 auto;
  min-width: 0;
}

.auth-language-picker__trigger {
  min-height: 3rem;
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 1rem;
  background: #fff;
  color: #0f172a;
  padding: 0.8rem 0.95rem;
  font: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  cursor: pointer;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.auth-language-picker__trigger--plain {
  min-height: auto;
  width: 6.4rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  padding: 0;
  color: #166534;
  font-weight: 600;
  gap: 0.3rem;
  box-shadow: none;
}

.auth-language-picker__trigger--panel {
  color: #ffffff;
  width: auto;
  justify-content: flex-start;
  gap: 0.35rem;
  font-weight: 400;
}

.auth-language-picker__trigger:hover,
.auth-language-picker__trigger:focus-visible,
.auth-language-picker__trigger.is-open {
  border-color: #1f7a46;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.12);
  outline: none;
}

.auth-language-picker__trigger--plain:hover,
.auth-language-picker__trigger--plain:focus-visible,
.auth-language-picker__trigger--plain.is-open {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}

.auth-language-picker__trigger .app-icon {
  color: #64748b;
  transition: transform 0.16s ease;
}

.auth-language-picker__trigger--plain .app-icon {
  color: currentColor;
}

.auth-language-picker__current-wrap {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 0.45rem;
}

.auth-language-picker__trigger--panel .auth-language-picker__current-wrap {
  gap: 0.38rem;
}

.auth-language-picker__current {
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
}

.auth-language-picker__trigger--panel .auth-language-picker__current {
  flex: 0 0 auto;
  font-weight: 400;
}

.auth-language-picker__trigger.is-open .app-icon {
  transform: rotate(180deg);
}

.auth-language-picker__menu {
  position: absolute;
  top: calc(100% + 0.45rem);
  right: 0;
  left: 0;
  z-index: var(--dropdown-z-index);
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  background: var(--dropdown-bg);
  box-shadow: var(--dropdown-shadow);
  padding: var(--dropdown-padding);
}

.auth-language-picker__menu--plain {
  top: auto;
  bottom: calc(100% + 0.55rem);
  left: auto;
  min-width: 8.75rem;
}

.auth-language-picker__menu--panel {
  right: 0;
  left: auto;
  width: max-content;
  min-width: 8rem;
  max-width: min(10rem, calc(100vw - 2rem));
  padding: 0.38rem;
  border-radius: 12px;
}

.auth-language-picker__menu--panel .auth-language-picker__option {
  width: auto;
  min-width: 100%;
  gap: 0.45rem;
  padding: 0.5rem 0.62rem;
  border-radius: 8px;
  font-size: var(--app-control-font-size);
}

.auth-language-picker__menu--panel .auth-language-picker__option.active {
  background: rgba(22, 101, 52, 0.09);
  color: #166534;
}

.auth-language-picker__menu--panel .auth-language-picker__option:not(.active):hover,
.auth-language-picker__menu--panel .auth-language-picker__option:not(.active):focus-visible {
  background: #f8fafc;
}

.auth-language-picker__menu--panel .auth-language-picker__option-copy {
  gap: 0.45rem;
}

.auth-language-picker__option {
  width: 100%;
  border: 0;
  border-radius: var(--dropdown-item-radius);
  background: transparent;
  color: var(--dropdown-item-hover-text);
  padding: var(--dropdown-item-padding);
  font: inherit;
  font-weight: 400;
  line-height: 1.4;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
  cursor: pointer;
  white-space: nowrap;
}

.auth-language-picker__option-copy {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 0.55rem;
}

.auth-language-picker__flag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.98rem;
  line-height: 1;
}

.auth-language-picker__trigger--panel .auth-language-picker__flag {
  font-size: 1.22rem;
}

.auth-language-picker__menu--panel .auth-language-picker__flag {
  font-size: 0.88rem;
}

.auth-language-picker__option:hover,
.auth-language-picker__option:focus-visible {
  background: var(--dropdown-item-hover-bg);
  outline: none;
}

@media (max-width: 900px) {
  .auth-language-picker {
    width: 100%;
    min-width: 0;
  }

  .auth-language-picker--plain {
    width: 12rem;
    min-width: 12rem;
    max-width: 12rem;
  }
}
</style>
