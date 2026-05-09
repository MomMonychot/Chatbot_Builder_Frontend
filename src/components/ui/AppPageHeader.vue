<!-- File: src/components/ui/AppPageHeader.vue | Purpose: Reusable static page header with optional back button. -->
<template>
  <div
    ref="headerRootRef"
    :class="[
      containerClass,
      { 'app-page-header--line-collapsed': isLineCollapsed },
    ]"
    @mouseenter="handleHeaderPointerEnter"
    @mousemove="handleHeaderPointerMove"
    @mouseleave="handleHeaderPointerLeave"
    @wheel.passive="hideLineToggle"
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
      @mouseenter="handleLineZonePointerEnter"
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
    default: false,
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
const headerRootRef = ref(null);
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

const isPointerWithinRect = (event, rect) => {
  if (
    typeof event?.clientX !== "number" ||
    typeof event?.clientY !== "number"
  ) {
    return false;
  }
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
};

const updateLineToggleFromPointer = (clientX) => {
  const zone = lineZoneRef.value;
  if (!zone) return;
  const rect = zone.getBoundingClientRect();
  const buttonHalf = 16;
  const pointerX =
    typeof clientX === "number" ? clientX - rect.left : rect.width / 2;
  lineToggleLeft.value = Math.max(
    buttonHalf,
    Math.min(rect.width - buttonHalf, pointerX),
  );
  isLineToggleVisible.value = true;
};

const handleLineZonePointerEnter = (event) => {
  updateLineToggleFromPointer(event?.clientX);
};

const handleLineZonePointerMove = (event) => {
  updateLineToggleFromPointer(event?.clientX);
};

const updateVisibleHeaderToggleFromPointer = (event) => {
  if (isLineCollapsed.value) return;
  const header = headerRootRef.value;
  if (!header) return;
  const rect = header.getBoundingClientRect();
  if (!isPointerWithinRect(event, rect)) {
    isLineToggleVisible.value = false;
    return;
  }
  const triggerBand = Math.min(24, Math.max(14, rect.height * 0.28));
  if (typeof event?.clientY === "number" && event.clientY < rect.bottom - triggerBand) {
    isLineToggleVisible.value = false;
    return;
  }
  updateLineToggleFromPointer(event?.clientX);
};

const handleHeaderPointerEnter = (event) => {
  updateVisibleHeaderToggleFromPointer(event);
};

const handleHeaderPointerMove = (event) => {
  updateVisibleHeaderToggleFromPointer(event);
};

const handleHeaderPointerLeave = () => {
  hideLineToggle();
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
