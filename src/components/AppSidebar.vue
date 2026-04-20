<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside
    class="flex flex-col justify-between px-[10px] pb-3 max-[980px]:min-w-0 max-[980px]:flex-row max-[980px]:items-center max-[980px]:justify-start max-[980px]:gap-2.5 max-[980px]:px-2 max-[980px]:pb-2.5 max-[980px]:pt-2"
    :aria-label="t('navigation.primary')"
  >
    <div
      class="flex w-full flex-col items-stretch gap-2 max-[980px]:min-w-0 max-[980px]:flex-1 max-[980px]:flex-row max-[980px]:items-center max-[980px]:gap-2.5 max-[980px]:overflow-x-auto max-[980px]:overflow-y-hidden"
    >
      <nav
        class="mt-0 flex w-full flex-col items-stretch gap-2 p-0 max-[980px]:w-max max-[980px]:min-w-max max-[980px]:flex-row max-[980px]:items-center max-[980px]:flex-nowrap"
      >
        <button
          v-for="item in sidebarItems"
          :key="item.id"
          type="button"
          class="flex w-full min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border-0 bg-transparent px-1 py-[7px] transition-[background-color,color,box-shadow] duration-150 max-[980px]:h-auto max-[980px]:w-20 max-[980px]:min-h-[58px] max-[980px]:shrink-0"
          :class="{
            'bg-white shadow-[0_8px_18px_rgba(15,23,42,0.2)]':
              currentSelectedItemId === item.id,
            'text-white hover:bg-white/15':
              currentSelectedItemId !== item.id,
          }"
          :style="{
            color:
              currentSelectedItemId === item.id
                ? 'var(--brand-gold)'
                : undefined,
          }"
          @click="handleSelectItem(item.id)"
        >
          <span class="[&_.app-icon]:text-[1.5rem]">
            <AppIcon :name="resolveIconName(item)" size="lg" />
          </span>
          <span class="text-base font-bold leading-none">{{ item.label }}</span>
        </button>
      </nav>
    </div>

    <div class="flex w-full flex-col gap-2 max-[980px]:w-auto max-[980px]:flex-row max-[980px]:items-center">
      <button
        type="button"
        class="group relative inline-flex h-[38px] w-full max-w-[88px] shrink-0 items-center self-center overflow-hidden rounded-full border border-white/55 bg-white/18 p-0 text-white transition-colors duration-150 hover:bg-white/24 max-[980px]:hidden"
        :aria-label="languageButtonAriaLabel"
        @click="toggleLanguage"
      >
        <span
          class="pointer-events-none absolute bottom-[3px] left-[3px] top-[3px] w-[calc(50%_-_3px)] transition-transform duration-200"
          :class="languageStore.locale === 'km' ? 'translate-x-full' : 'translate-x-0'"
          aria-hidden="true"
        >
          <span class="block h-full w-full rounded-full bg-white shadow-[0_3px_8px_rgba(15,23,42,0.18)]" />
        </span>
        <span class="relative z-10 grid h-full w-full grid-cols-2 text-center text-[0.9rem] font-semibold leading-none">
          <span class="flex translate-x-[2px] items-center justify-center" :class="languageStore.locale === 'en' ? 'text-slate-700' : 'text-white/95'">EN</span>
          <span class="flex -translate-x-[2px] items-center justify-center" :class="languageStore.locale === 'km' ? 'text-slate-700' : 'text-white/95'">KH</span>
        </span>
      </button>

      <button
        v-if="props.showLogin"
        type="button"
        class="w-full cursor-pointer rounded-[10px] border border-white bg-black/15 px-0 py-2 text-[0.9rem] font-bold text-white max-[980px]:hidden"
        @click="$emit('login')"
      >
        {{ resolvedLoginLabel }}
      </button>
    </div>
  </aside>
</template>

<script setup>
/**
 * Purpose: Render primary navigation tabs and route switching logic.
 * Used by: src/components/AppShell.vue
 * Created for: Keep navigation behavior in one reusable component.
 */
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import AppIcon from "./ui/AppIcon.vue";
import { useNavStore } from "@/stores/navigation";
import { useLanguageStore } from "@/stores/language";

// emit: Event emitter for this component.
const emit = defineEmits(["navigate", "login"]);
// props: Component props definition.
const props = defineProps({
  showLogin: {
    type: Boolean,
    default: true,
  },
  loginLabel: {
    type: String,
    default: "",
  },
  items: {
    type: Array,
    default: () => [],
  },
});

// route: Current route object (params/query/path info).
const route = useRoute();
// router: Router instance used for navigation actions.
const router = useRouter();
// navStore: Local value/helper used by this component.
const navStore = useNavStore();
// languageStore: Local value/helper used by this component.
const languageStore = useLanguageStore();
const { t, te } = useI18n();

// defaultSidebarItems: Constant options/config data for this component.
const defaultSidebarItems = [
  {
    id: "data",
    iconName: "data",
  },
  {
    id: "training",
    iconName: "training",
  },
  {
    id: "chat",
    iconName: "chat",
  },
];

// resolveIconName: Helper function used by this component.
const resolveIconName = (item) => {
  const rawValue = String(item?.iconName ?? item?.icon ?? "").trim();
  if (!rawValue || rawValue.includes("<")) {
    return "mdi-help-circle-outline";
  }
  return rawValue;
};

// sidebarItems: Computed value derived from reactive state.
const sidebarItems = computed(() => {
  const sourceItems =
    Array.isArray(props.items) && props.items.length > 0
      ? props.items
      : defaultSidebarItems;

  return sourceItems.map((item) => {
    const itemId = String(item?.id ?? "");
    const translationKey = `navigation.${itemId}`;
    const localizedLabel = itemId && te(translationKey)
      ? t(translationKey)
      : String(item?.label ?? "");
    return {
      ...item,
      label: localizedLabel,
    };
  });
});

const languageButtonAriaLabel = computed(() => {
  return languageStore.locale === "km"
    ? t("navigation.switchToEnglish")
    : t("navigation.switchToKhmer");
});

const resolvedLoginLabel = computed(() => props.loginLabel || t("common.logIn"));

const toggleLanguage = () => {
  languageStore.toggleLocale();
};

// currentSelectedItemId: Computed value derived from reactive state.
const currentSelectedItemId = computed(() => {
  const segment = String(route.path ?? "").split("/")[1] ?? "";
  if (
    segment === "" ||
    segment === "dataset" ||
    segment === "data-list" ||
    segment === "data-form"
  ) {
    return "data";
  }
  if (
    segment === "training" ||
    segment === "model" ||
    segment === "train-model"
  ) {
    return "training";
  }
  return segment;
});

// handleSelectItem: Helper function used by this component.
const handleSelectItem = (itemId) => {
  emit("navigate", itemId);

  const defaults = { data: "/dataset", training: "/train-model", chat: "/chat" };

  // Clicking the currently active feature tab should reset to its root page.
  if (itemId === currentSelectedItemId.value) {
    const defaultTarget = defaults[itemId] ?? `/${itemId}`;
    if (
      (itemId === "data" || itemId === "training") &&
      route.path !== defaultTarget
    ) {
      navStore.setPath(itemId, defaultTarget);
    }
    if (route.path !== defaultTarget) {
      router.push(defaultTarget);
    }
    return;
  }

  const savedPath =
    itemId === "data" || itemId === "training"
      ? navStore.savedPaths[itemId]
      : "";

  const redirectConfig = {
    data: { allowed: ["dataset", "data-list", "data-form"], fallback: "/dataset" },
    training: { allowed: ["training", "model", "train-model"], fallback: "/train-model" },
  };

  const config = redirectConfig[itemId];

  if (config) {
    const saveHead = String(savedPath ?? "").split("/")[1] ?? "";
    const target = config.allowed.includes(saveHead)
      ? savedPath
      : config.fallback;
    router.push(target);
    return;
  }

  router.push("/" + itemId);
};
</script>
