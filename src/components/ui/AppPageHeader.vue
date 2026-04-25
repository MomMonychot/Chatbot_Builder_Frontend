<!-- File: src/components/ui/AppPageHeader.vue | Purpose: Reusable static page header with optional back button. -->
<template>
  <div
    :class="[
      containerClass,
      { 'app-page-header--line-collapsed': isLineCollapsed },
    ]"
  >
    <div class="app-page-header-body">
      <div :class="leftClass">
        <button
          v-if="showBackButton"
          type="button"
          :class="backButtonClass"
          :aria-label="resolvedBackAriaLabel"
          @click="$emit('back')"
        >
          <AppIcon name="back" />
          <span>{{ resolvedBackLabel }}</span>
        </button>
        <slot name="left" />
        <AppPageTitle
          root-tag="h1"
          :root-class="titleClass"
          :show-heading-element="false"
          :wrap-title-text-in-span="true"
          :title="title"
          :title-tooltip="resolvedTitleTooltip"
          :show-info="showInfo"
          :info-aria-label="resolvedInfoAriaLabel"
          :info-title="resolvedInfoTitle"
          :info-lines="infoLines"
        />
      </div>

      <div :class="rightClass">
        <slot name="right" />
      </div>
    </div>

    <div
      v-if="showLineCollapse"
      ref="lineZoneRef"
      class="app-page-header-line-zone"
      @mousemove="handleLineZonePointerMove"
      @mouseleave="hideLineToggle"
    >
      <button
        type="button"
        class="app-page-header-line-toggle"
        :class="isLineToggleVisible ? 'is-visible' : ''"
        :style="lineToggleStyle"
        :aria-expanded="isLineCollapsed ? 'false' : 'true'"
        :aria-label="
          isLineCollapsed
            ? resolvedExpandHeaderAriaLabel
            : resolvedCollapseHeaderAriaLabel
        "
        :title="
          isLineCollapsed
            ? resolvedExpandHeaderAriaLabel
            : resolvedCollapseHeaderAriaLabel
        "
        @click="handleLineToggleClick"
      >
        <AppIcon :name="isLineCollapsed ? 'chevron-down' : 'chevron-up'" />
      </button>
    </div>
  </div>
</template>

<script setup>
/**
 * Purpose: Standardize page headers across views while allowing per-page actions.
 * Used by: DataList, Dataform, Model (and extendable to other pages).
 * Created for: Keep title/back/action layout consistent and reusable.
 */
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import AppIcon from "./AppIcon.vue";
import AppPageTitle from "./AppPageTitle.vue";

defineEmits(["back"]);
const { t } = useI18n();

const props = defineProps({
  containerClass: {
    type: [String, Array, Object],
    default: "app-page-header",
  },
  leftClass: {
    type: [String, Array, Object],
    default: "app-page-header-left",
  },
  rightClass: {
    type: [String, Array, Object],
    default: "app-page-header-right",
  },
  titleClass: {
    type: [String, Array, Object],
    default: "app-page-title page-title-with-info",
  },
  title: {
    type: String,
    required: true,
  },
  titleTooltip: {
    type: String,
    default: "",
  },
  showInfo: {
    type: Boolean,
    default: true,
  },
  infoAriaLabel: {
    type: String,
    default: "",
  },
  infoTitle: {
    type: String,
    default: "",
  },
  infoLines: {
    type: Array,
    default: () => [],
  },
  showBackButton: {
    type: Boolean,
    default: false,
  },
  backLabel: {
    type: String,
    default: "",
  },
  backAriaLabel: {
    type: String,
    default: "",
  },
  backButtonClass: {
    type: [String, Array, Object],
    default: "secondary-action-button app-page-header-back",
  },
  showLineCollapse: {
    type: Boolean,
    default: true,
  },
  lineCollapseStorageKey: {
    type: String,
    default: "",
  },
  collapseHeaderAriaLabel: {
    type: String,
    default: "",
  },
  expandHeaderAriaLabel: {
    type: String,
    default: "",
  },
});

const isLineCollapsed = ref(false);
const lineZoneRef = ref(null);
const isLineToggleVisible = ref(false);
const lineToggleLeft = ref(null);
const resolvedInfoTitle = computed(() => props.infoTitle || props.title);
const resolvedTitleTooltip = computed(() => props.titleTooltip || props.title);
const resolvedBackLabel = computed(() => props.backLabel || t("common.back"));
const resolvedBackAriaLabel = computed(
  () => props.backAriaLabel || t("common.goBack"),
);
const resolvedInfoAriaLabel = computed(
  () => props.infoAriaLabel || t("page.information"),
);
const resolvedCollapseHeaderAriaLabel = computed(
  () => props.collapseHeaderAriaLabel || t("common.hideHeader"),
);
const resolvedExpandHeaderAriaLabel = computed(
  () => props.expandHeaderAriaLabel || t("common.showHeader"),
);
const lineToggleStyle = computed(() =>
  lineToggleLeft.value == null ? undefined : { left: `${lineToggleLeft.value}px` },
);

const handleLineZonePointerMove = (event) => {
  const zone = lineZoneRef.value;
  if (!zone) return;
  const rect = zone.getBoundingClientRect();
  const buttonHalf = 16;
  const pointerX = event.clientX - rect.left;
  lineToggleLeft.value = Math.max(
    buttonHalf,
    Math.min(rect.width - buttonHalf, pointerX),
  );
  isLineToggleVisible.value = true;
};

const hideLineToggle = () => {
  isLineToggleVisible.value = false;
};

const persistLineCollapse = () => {
  if (!props.lineCollapseStorageKey) return;
  try {
    localStorage.setItem(
      props.lineCollapseStorageKey,
      isLineCollapsed.value ? "1" : "0",
    );
  } catch (error) {
    console.warn("Unable to persist page header collapse state:", error);
  }
};

const restoreLineCollapse = () => {
  if (!props.lineCollapseStorageKey) return;
  try {
    isLineCollapsed.value =
      localStorage.getItem(props.lineCollapseStorageKey) === "1";
  } catch (error) {
    console.warn("Unable to restore page header collapse state:", error);
    isLineCollapsed.value = false;
  }
};

const toggleLineCollapse = () => {
  isLineCollapsed.value = !isLineCollapsed.value;
  persistLineCollapse();
};

const handleLineToggleClick = (event) => {
  toggleLineCollapse();
  hideLineToggle();
  event.currentTarget?.blur?.();
};

onMounted(() => {
  restoreLineCollapse();
});

onBeforeUnmount(() => {
  hideLineToggle();
});
</script>
