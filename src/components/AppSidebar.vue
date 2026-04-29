<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside
    ref="sidebarShellRef"
    class="sidebar-shell group/sidebar relative z-30 flex flex-col justify-between overflow-visible bg-transparent max-[768px]:min-w-0 max-[768px]:rounded-none max-[768px]:shadow-none max-[768px]:flex-row max-[768px]:items-center max-[768px]:justify-start max-[768px]:gap-2.5 max-[768px]:px-2 max-[768px]:pb-2.5"
    :aria-label="t('navigation.primary')"
    :data-collapsed="navStore.sidebarCollapsed ? 'true' : 'false'"
    @mousemove="handleSidebarPointerMove"
    @mouseleave="hideCollapseToggle"
    @wheel.passive="hideCollapseToggle"
  >
    <button
      type="button"
      class="sidebar-collapse-toggle max-[768px]:hidden"
      :class="isCollapseToggleVisible ? 'is-visible' : ''"
      :aria-label="navStore.sidebarCollapsed ? t('navigation.expandSidebar') : t('navigation.collapseSidebar')"
      :style="collapseToggleStyle"
      @click="handleCollapseToggleClick"
    >
      <AppIcon
        :name="navStore.sidebarCollapsed ? 'chevron-right' : 'chevron-left'"
        size="lg"
      />
    </button>

    <div
      class="sidebar-panel flex w-full flex-col items-stretch gap-3 max-[768px]:min-w-0 max-[768px]:flex-1 max-[768px]:flex-row max-[768px]:items-center max-[768px]:gap-2.5 max-[768px]:overflow-x-auto max-[768px]:overflow-y-hidden"
      :class="navStore.sidebarCollapsed ? 'px-[4px] pb-3' : 'px-3 pb-3'"
    >
      <div class="sidebar-brand-block flex w-full justify-center px-2 text-center max-[768px]:hidden">
        <div
          class="sidebar-brand-content flex flex-col items-center gap-2"
          :class="navStore.sidebarCollapsed ? 'w-[72px]' : 'w-full max-w-[186px]'"
        >
          <img
            src="/logo.png"
            alt="FSA logo"
            class="object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.22)]"
            :class="navStore.sidebarCollapsed ? 'h-[46px] w-[46px]' : 'h-[92px] w-[92px]'"
          />
          <p
            v-if="!navStore.sidebarCollapsed"
            class="sidebar-brand-title m-0 max-w-[180px] text-center whitespace-normal font-extrabold text-[var(--brand-gold)]"
          >
            {{ t("app.brand.full") }}
          </p>
        </div>
      </div>
      <nav
        class="sidebar-nav mt-0 flex w-full flex-col items-stretch gap-2 p-0 max-[768px]:w-max max-[768px]:min-w-max max-[768px]:flex-row max-[768px]:items-center max-[768px]:flex-nowrap"
      >
        <button
          v-for="item in sidebarItems"
          :key="item.id"
          type="button"
          class="sidebar-nav-button group/item relative flex w-full cursor-pointer flex-row items-center rounded-[14px] border-0 bg-transparent text-left transition-[background-color,color,box-shadow] duration-150 max-[768px]:h-auto max-[768px]:w-20 max-[768px]:min-h-[58px] max-[768px]:shrink-0 max-[768px]:flex-col max-[768px]:justify-center max-[768px]:gap-1 max-[768px]:px-1 max-[768px]:py-[7px] max-[768px]:text-center"
          :class="[
            currentSelectedItemId === item.id
              ? navStore.sidebarCollapsed
                ? 'justify-center gap-0 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-0'
                : 'justify-start gap-2.5 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-3 py-2 min-h-[52px]'
              : navStore.sidebarCollapsed
                ? 'justify-center gap-0 text-white hover:bg-white/8 hover:text-white px-0'
                : 'justify-start gap-2.5 text-white hover:bg-white/8 hover:text-white px-3 py-2 min-h-[50px]',
            navStore.sidebarCollapsed && currentSelectedItemId === item.id
              ? 'sidebar-nav-button--collapsed-active'
              : '',
          ]"
          @pointerdown="suppressTooltip(`nav-${item.id}`)"
          @mouseenter="handleTooltipEnter(`nav-${item.id}`)"
          @mouseleave="handleTooltipLeave(`nav-${item.id}`)"
          @focus="handleTooltipEnter(`nav-${item.id}`)"
          @blur="handleTooltipBlur(`nav-${item.id}`)"
          @click="handleSelectItem(item.id, $event)"
        >
          <span class="shrink-0 [&_.app-icon]:text-[1.38rem]">
            <AppIcon :name="resolveIconName(item)" size="lg" />
          </span>
          <span v-if="!navStore.sidebarCollapsed" class="text-[1.02rem] font-normal leading-none">
            {{ item.label }}
          </span>
          <span
            v-if="navStore.sidebarCollapsed"
            class="sidebar-tooltip"
            :class="isTooltipVisible(`nav-${item.id}`) ? 'is-visible' : ''"
            role="tooltip"
          >
            {{ item.label }}
          </span>
        </button>
      </nav>

      <div
        class="sidebar-bottom-controls mt-auto flex w-full flex-col gap-2 max-[768px]:w-auto max-[768px]:flex-row max-[768px]:items-center"
      >
        <div
          ref="settingsWrapRef"
          class="sidebar-settings-wrap relative flex w-full max-[768px]:hidden"
          :class="navStore.sidebarCollapsed ? 'justify-center' : 'justify-start'"
        >
          <button
            ref="settingsButtonRef"
            type="button"
            class="sidebar-settings-button group/settings relative inline-flex shrink-0 items-center border-0 bg-transparent text-white transition-colors duration-150"
            :class="
              navStore.sidebarCollapsed
                ? 'h-[32px] w-[32px] justify-center p-0'
                : 'w-full min-h-[50px] justify-start gap-2.5 rounded-[14px] px-3 py-2'
            "
            :aria-label="t('navigation.settings')"
            :aria-expanded="isSettingsOpen ? 'true' : 'false'"
            :aria-haspopup="'menu'"
            @pointerdown="suppressTooltip('settings')"
            @mouseenter="handleTooltipEnter('settings')"
            @mouseleave="handleTooltipLeave('settings')"
            @focus="handleTooltipEnter('settings')"
            @blur="handleTooltipBlur('settings')"
            @click="toggleSettingsMenu($event)"
          >
            <AppIcon name="settings" />
            <span
              v-if="!navStore.sidebarCollapsed"
              class="text-[1.02rem] font-normal leading-none"
            >
              {{ t("navigation.settings") }}
            </span>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip sidebar-tooltip-bottom"
              :class="isTooltipVisible('settings') ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ t("navigation.settings") }}
            </span>
          </button>

          <div
            v-if="isSettingsOpen"
            ref="settingsMenuRef"
            class="sidebar-settings-menu"
            role="dialog"
            :aria-label="settingsLanguageLabel"
          >
            <div class="sidebar-settings-row">
              <p class="sidebar-settings-title">
                {{ settingsLanguageLabel }}
              </p>
              <div class="sidebar-language-toggle">
                <span
                  class="sidebar-language-toggle-label"
                  :class="languageStore.locale === 'en' ? 'is-active' : ''"
                >
                  EN
                </span>
                <button
                  type="button"
                  class="sidebar-language-switch"
                  :class="languageStore.locale === 'km' ? 'is-khmer' : 'is-english'"
                  :aria-label="settingsLanguageLabel"
                  :aria-pressed="languageStore.locale === 'km' ? 'true' : 'false'"
                  @click="toggleLanguage"
                >
                  <span aria-hidden="true" class="sidebar-language-switch-thumb" />
                </button>
                <span
                  class="sidebar-language-toggle-label"
                  :class="languageStore.locale === 'km' ? 'is-active' : ''"
                >
                  KH
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          v-if="props.showLogin"
          type="button"
          class="sidebar-login-button relative inline-flex cursor-pointer items-center justify-center text-[0.88rem] text-white max-[768px]:hidden"
          :class="
            navStore.sidebarCollapsed
              ? 'h-[34px] w-[34px] self-center border-0 bg-transparent p-0'
              : 'w-full rounded-[12px] border border-white bg-black/15 px-0 py-2 font-normal'
          "
          @pointerdown="suppressTooltip('login')"
          @mouseenter="handleTooltipEnter('login')"
          @mouseleave="handleTooltipLeave('login')"
          @focus="handleTooltipEnter('login')"
          @blur="handleTooltipBlur('login')"
          @click="handleLoginClick($event)"
        >
          <AppIcon v-if="navStore.sidebarCollapsed" name="profile" />
          <span v-else>{{ resolvedLoginLabel }}</span>
          <span
            v-if="navStore.sidebarCollapsed"
            class="sidebar-tooltip sidebar-tooltip-bottom"
            :class="isTooltipVisible('login') ? 'is-visible' : ''"
            role="tooltip"
          >
            {{ resolvedLoginLabel }}
          </span>
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup>
/**
 * Purpose: Render primary navigation tabs and route switching logic.
 * Used by: src/components/AppShell.vue
 * Created for: Keep navigation behavior in one reusable component.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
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
const settingsLanguageLabel = "Language";
const sidebarShellRef = ref(null);
const settingsWrapRef = ref(null);
const settingsButtonRef = ref(null);
const settingsMenuRef = ref(null);
const isSettingsOpen = ref(false);
const collapseToggleTop = ref(null);
const isCollapseToggleVisible = ref(false);
const visibleTooltipId = ref("");
const tooltipHoldId = ref("");
const suppressCollapsedTooltipsUntilLeave = ref(false);
let tooltipTimer = null;
const getGlobalCollapsedTooltipSuppressed = () =>
  Boolean(globalThis.__appSidebarCollapsedTooltipSuppressed);
const setGlobalCollapsedTooltipSuppressed = (value) => {
  globalThis.__appSidebarCollapsedTooltipSuppressed = Boolean(value);
};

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

const resolvedLoginLabel = computed(() => props.loginLabel || t("common.logIn"));
const collapseToggleStyle = computed(() => {
  return collapseToggleTop.value == null ? undefined : { top: `${collapseToggleTop.value}px` };
});

const closeSettingsMenu = () => {
  isSettingsOpen.value = false;
};

const toggleSettingsMenu = (event) => {
  suppressTooltip("settings");
  isSettingsOpen.value = !isSettingsOpen.value;
  event?.currentTarget?.blur?.();
};

const setLanguage = (locale) => {
  languageStore.setLocale(locale);
  closeSettingsMenu();
};

const toggleLanguage = () => {
  languageStore.toggleLocale();
};

const handleGlobalPointerDown = (event) => {
  const root = settingsWrapRef.value;
  if (!root) {
    return;
  }
  if (root.contains(event.target)) {
    return;
  }
  closeSettingsMenu();
};

const handleGlobalKeydown = (event) => {
  if (event.key === "Escape") {
    closeSettingsMenu();
  }
};

const clearTooltipTimer = () => {
  if (tooltipTimer) {
    clearTimeout(tooltipTimer);
    tooltipTimer = null;
  }
};

const isTooltipEligible = () => navStore.sidebarCollapsed && window.innerWidth > 768;

const isTooltipVisible = (id) => visibleTooltipId.value === id;

const handleTooltipEnter = (id) => {
  if (
    !isTooltipEligible() ||
    tooltipHoldId.value === id ||
    suppressCollapsedTooltipsUntilLeave.value ||
    getGlobalCollapsedTooltipSuppressed()
  ) {
    return;
  }
  clearTooltipTimer();
  visibleTooltipId.value = id;
  tooltipTimer = window.setTimeout(() => {
    if (visibleTooltipId.value === id) {
      visibleTooltipId.value = "";
    }
  }, 2000);
};

const handleTooltipLeave = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  if (tooltipHoldId.value === id) {
    tooltipHoldId.value = "";
  }
  clearTooltipTimer();
};

const handleTooltipBlur = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const suppressTooltip = (id) => {
  tooltipHoldId.value = id;
  suppressCollapsedTooltipsUntilLeave.value = true;
  setGlobalCollapsedTooltipSuppressed(true);
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const handleLoginClick = (event) => {
  suppressTooltip("login");
  event?.currentTarget?.blur?.();
  emit("login");
};

const clearCollapsedTooltipSuppression = () => {
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  suppressCollapsedTooltipsUntilLeave.value = false;
  setGlobalCollapsedTooltipSuppressed(false);
  clearTooltipTimer();
};

const hideCollapseToggle = () => {
  isCollapseToggleVisible.value = false;
  clearCollapsedTooltipSuppression();
};

const resetCollapseTogglePosition = () => {
  const shell = sidebarShellRef.value;
  if (!shell) {
    collapseToggleTop.value = null;
    return;
  }
  collapseToggleTop.value = shell.getBoundingClientRect().height / 2;
};

const handleSidebarPointerMove = (event) => {
  if (window.innerWidth <= 768) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideShell =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;
  if (!isInsideShell) {
    isCollapseToggleVisible.value = false;
    return;
  }
  const edgeActivationWidth = 28;
  const isInCollapseZone = event.clientX >= rect.right - edgeActivationWidth;
  if (!isInCollapseZone) {
    isCollapseToggleVisible.value = false;
    return;
  }
  const pointerY = event.clientY - rect.top;
  const buttonHalf = 18;
  isCollapseToggleVisible.value = true;
  collapseToggleTop.value = Math.max(buttonHalf, Math.min(rect.height - buttonHalf, pointerY));
};

const handleWindowResize = () => {
  resetCollapseTogglePosition();
};

const handleWindowPointerMove = (event) => {
  if (!getGlobalCollapsedTooltipSuppressed()) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    clearCollapsedTooltipSuppression();
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideSidebar =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;

  if (!isInsideSidebar) {
    clearCollapsedTooltipSuppression();
  }
};

const handleCollapseToggleClick = (event) => {
  navStore.toggleSidebarCollapsed();
  isCollapseToggleVisible.value = false;
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  clearTooltipTimer();
  event.currentTarget?.blur?.();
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
const handleSelectItem = (itemId, event) => {
  suppressTooltip(`nav-${itemId}`);
  event?.currentTarget?.blur?.();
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

watch(
  () => navStore.sidebarCollapsed,
  () => {
    closeSettingsMenu();
    visibleTooltipId.value = "";
    tooltipHoldId.value = "";
    suppressCollapsedTooltipsUntilLeave.value = false;
    setGlobalCollapsedTooltipSuppressed(false);
    clearTooltipTimer();
  },
);

onMounted(() => {
  window.addEventListener("pointerdown", handleGlobalPointerDown);
  window.addEventListener("pointermove", handleWindowPointerMove);
  window.addEventListener("keydown", handleGlobalKeydown);
  window.addEventListener("resize", handleWindowResize);
  nextTick(() => {
    resetCollapseTogglePosition();
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("pointerdown", handleGlobalPointerDown);
  window.removeEventListener("pointermove", handleWindowPointerMove);
  window.removeEventListener("keydown", handleGlobalKeydown);
  window.removeEventListener("resize", handleWindowResize);
  clearTooltipTimer();
});
</script>

<style scoped>
.sidebar-shell {
  height: 100%;
  gap: 10px;
}

.sidebar-panel {
  background: linear-gradient(180deg, var(--shell-bg-start), var(--shell-bg-end));
  box-shadow: 3px 0 12px rgba(15, 23, 42, 0.12);
}

.sidebar-panel {
  flex: 1 1 auto;
  min-height: 0;
  border-radius: 0 25px 25px 0;
  overflow: visible;
}

.sidebar-brand-block {
  flex: 0 0 auto;
  position: relative;
  padding-top: 20px;
  padding-bottom: 4px;
}

.sidebar-brand-content {
  padding-bottom: 2px;
}

.sidebar-brand-title {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  font-size: var(--app-text-lg);
  line-height: 1.22;
  letter-spacing: 0.01em;
  text-wrap: balance;
}

.sidebar-brand-block::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-bottom-controls {
  flex: 0 0 auto;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-settings-wrap {
  z-index: 75;
}

.sidebar-settings-button {
  outline: none;
}

.sidebar-settings-button:focus-visible {
  color: #ffffff;
}

.sidebar-settings-button :deep(.app-icon) {
  font-size: 1.45rem;
  stroke-width: 2.35;
}

.sidebar-settings-menu {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(100% + 8px);
  box-sizing: border-box;
  border-radius: 18px;
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: #ffffff;
  padding: 12px 14px;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.14);
  backdrop-filter: none;
}

.sidebar-settings-row {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
}

.sidebar-settings-title {
  flex: 0 1 auto;
  min-width: 0;
  margin: 0;
  color: #475569;
  font-size: 0.82rem;
  font-weight: 400;
  line-height: 1.2;
  text-transform: none;
  letter-spacing: 0;
  white-space: nowrap;
}

.sidebar-language-toggle {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.sidebar-language-toggle-label {
  color: #94a3b8;
  font-size: 0.72rem;
  font-weight: 400;
  line-height: 1;
  transition: color 0.15s ease, opacity 0.15s ease;
}

.sidebar-language-toggle-label.is-active {
  color: #334155;
}

.sidebar-language-switch {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  width: 44px;
  min-width: 44px;
  max-width: 44px;
  height: 24px;
  align-items: center;
  justify-content: flex-start;
  padding: 2px;
  border-radius: 999px;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: #e8eef5;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.sidebar-language-switch-thumb {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.12),
    inset 0 0 0 1px rgba(226, 232, 240, 0.92);
  transition: transform 0.18s ease;
}

.sidebar-language-switch:hover,
.sidebar-language-switch:focus-visible {
  background: #e2e8f0;
  outline: none;
}

.sidebar-language-switch.is-khmer .sidebar-language-switch-thumb {
  transform: translateX(20px);
}

.sidebar-nav {
  flex: 1 1 auto;
}

.sidebar-nav-button {
  position: relative;
}

.sidebar-nav-button :deep(.app-icon) {
  stroke-width: 2;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button--collapsed-active {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  height: 50px;
  min-height: 50px;
  flex: 0 0 50px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 14px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  height: 50px;
  min-height: 50px;
  flex: 0 0 50px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 14px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-panel {
  align-items: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-block {
  width: 100%;
  padding-left: 0;
  padding-right: 0;
  padding-top: 0;
  padding-bottom: 0;
  min-height: calc(
    var(--app-page-header-min-height) +
    var(--app-page-header-pad-top) +
    var(--app-page-header-pad-bottom) - 19px
  );
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-content {
  min-height: 100%;
  justify-content: center;
  padding-bottom: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav {
  width: 100%;
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-menu {
  left: 0;
  right: auto;
  top: auto;
  bottom: calc(100% + 8px);
  transform: none;
  width: 180px;
  min-width: 180px;
  max-width: 180px;
  padding: 10px 12px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-row {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-title {
  font-size: 0.76rem;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-toggle {
  gap: 5px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-toggle-label {
  font-size: 0.64rem;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-switch {
  width: 42px;
  min-width: 42px;
  max-width: 42px;
  height: 24px;
  padding: 2px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-switch-thumb {
  width: 18px;
  height: 18px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-switch.is-khmer .sidebar-language-switch-thumb {
  transform: translateX(18px);
}

.sidebar-tooltip {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
  border-radius: 12px;
  border: 1px solid rgba(209, 213, 219, 0.9);
  background: #ffffff;
  color: #1f2937;
  font-size: 0.82rem;
  line-height: 1.3;
  padding: 8px 12px;
  white-space: nowrap;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
  z-index: 60;
}

.sidebar-tooltip-bottom {
  left: calc(100% + 12px);
  top: 50%;
  bottom: auto;
  transform: translateY(-50%);
}

.sidebar-tooltip.is-visible {
  opacity: 1;
  transform: translateY(-50%) translateX(0);
}

.sidebar-collapse-toggle {
  position: absolute;
  top: 50%;
  right: -14px;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 999px;
  background: #ffffff;
  color: #166534;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease, color 0.15s ease;
  z-index: 70;
}

.sidebar-collapse-toggle :deep(.app-icon) {
  font-size: 1.28rem;
  stroke-width: 2.7;
}

.sidebar-collapse-toggle.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.sidebar-collapse-toggle:hover,
.sidebar-collapse-toggle:focus-visible {
  color: #14532d;
  outline: none;
}

.sidebar-login-button :deep(.app-icon) {
  font-size: 1.22rem;
  stroke-width: 2.3;
}

.sidebar-shell[data-collapsed="true"] .sidebar-login-button {
  min-height: 34px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-login-button :deep(.app-icon) {
  font-size: 1.4rem;
  stroke-width: 2.38;
}

.sidebar-login-button:hover,
.sidebar-login-button:focus-visible {
  outline: none;
}

.sidebar-shell[data-collapsed="true"] .sidebar-login-button:hover,
.sidebar-shell[data-collapsed="true"] .sidebar-login-button:focus-visible {
  color: #f8fafc;
}

@media (max-width: 768px) {
  .sidebar-shell,
  .sidebar-panel,
  .sidebar-bottom-controls {
    height: auto;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
  }

  .sidebar-bottom-controls {
    border-top: 0;
    padding-top: 0;
  }

  .sidebar-brand-block {
    border-bottom: 0;
    padding-bottom: 0;
  }
}
</style>
