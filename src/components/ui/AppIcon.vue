<!-- File: src/components/ui/AppIcon.vue | Purpose: AppIcon reusable UI component. -->
<template>
  <component
    :is="resolvedIconComponent"
    class="app-icon inline-flex shrink-0 items-center justify-center align-middle leading-none"
    :class="sizeClass"
    size="1em"
    :stroke-width="resolvedStrokeWidth"
    :absolute-stroke-width="true"
    :aria-hidden="decorative ? 'true' : undefined"
  />
</template>

<script setup>
/**
 * Purpose: Map semantic icon names to MDI classes with consistent sizing.
 * Used by: Sidebar, model cards, dataset actions, history/actions across pages.
 * Created for: Unify icon rendering and remove repeated raw icon markup.
 */
import { computed } from "vue";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlertTriangle,
  ArrowDownWideNarrow,
  ArrowRight,
  ArrowUp,
  ArrowUpWideNarrow,
  Bold,
  Bot,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleChevronLeft,
  CircleChevronRight,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CirclePause,
  CircleUserRound,
  Copy,
  Database,
  Download,
  Ellipsis,
  Eraser,
  FileArchive,
  History,
  Import,
  Info,
  Italic,
  Link,
  List,
  ListOrdered,
  MapPin,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Search,
  Settings,
  SlidersHorizontal,
  SquarePen,
  Strikethrough,
  Trash2,
  Underline,
  Upload,
  Users,
  X,
} from "lucide-vue-next";

// props: Component props definition.
const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: "md",
  },
  decorative: {
    type: Boolean,
    default: true,
  },
});

// ICON_COMPONENT_MAP: Constant options/config data for this component.
const ICON_COMPONENT_MAP = {
  back: ChevronLeft,
  "circle-chevron-left": CircleChevronLeft,
  "circle-chevron-right": CircleChevronRight,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  chevronDown: ChevronDown,
  "chevron-down": ChevronDown,
  chevronUp: ChevronUp,
  "chevron-up": ChevronUp,
  edit: Pencil,
  delete: Trash2,
  duplicate: Copy,
  export: Upload,
  import: Download,
  chat: MessageSquare,
  history: History,
  data: Database,
  training: SlidersHorizontal,
  users: Users,
  search: Search,
  info: Info,
  "sort-filter": SlidersHorizontal,
  settings: Settings,
  profile: CircleUserRound,

  // MDI compatibility aliases
  "mdi-account-circle": CircleUserRound,
  "mdi-alert": AlertTriangle,
  "mdi-alert-circle-outline": CircleAlert,
  "mdi-arrow-right": ArrowRight,
  "mdi-arrow-up": ArrowUp,
  "mdi-check": Check,
  "mdi-check-circle-outline": CircleCheck,
  "mdi-chevron-down": ChevronDown,
  "mdi-chevron-up": ChevronUp,
  "mdi-chevron-left": ChevronLeft,
  "mdi-chevron-right": ChevronRight,
  "mdi-close": X,
  "mdi-cog-outline": Settings,
  "mdi-content-copy": Copy,
  "mdi-database-outline": Database,
  "mdi-delete-outline": Trash2,
  "mdi-dots-horizontal": Ellipsis,
  "mdi-export-variant": Upload,
  "mdi-folder-zip-outline": FileArchive,
  "mdi-help-circle-outline": CircleHelp,
  "mdi-history": History,
  "mdi-import": Download,
  "mdi-information-outline": Info,
  "mdi-magnify": Search,
  "mdi-map-marker-radius-outline": MapPin,
  "mdi-menu": PanelRightOpen,
  "mdi-menu-open": PanelRightClose,
  "mdi-menu-close": PanelRightOpen,
  "mdi-message-outline": MessageSquare,
  "mdi-pencil-outline": Pencil,
  "mdi-robot-outline": Bot,
  "mdi-sort-ascending": ArrowUpWideNarrow,
  "mdi-sort-descending": ArrowDownWideNarrow,
  "mdi-square-edit-outline": SquarePen,
  "mdi-stop": CirclePause,
  "mdi-tune-variant": SlidersHorizontal,
  "mdi-link": Link,
  "mdi-format-bold": Bold,
  "mdi-format-italic": Italic,
  "mdi-format-underline": Underline,
  "mdi-format-strikethrough-variant": Strikethrough,
  "mdi-format-list-bulleted": List,
  "mdi-format-list-numbered": ListOrdered,
  "mdi-format-align-left": AlignLeft,
  "mdi-format-align-center": AlignCenter,
  "mdi-format-align-right": AlignRight,
  "mdi-format-align-justify": AlignJustify,
  "mdi-format-clear": Eraser,
};

const resolveIconKey = (rawName) => {
  const normalizedName = String(rawName ?? "").trim();
  if (!normalizedName) {
    return "mdi-help-circle-outline";
  }
  const tokens = normalizedName.split(/\s+/).filter(Boolean);
  const mdiToken = [...tokens].reverse().find((token) => token.startsWith("mdi-"));
  if (mdiToken) {
    return mdiToken;
  }
  return normalizedName;
};

const resolvedIconKey = computed(() => resolveIconKey(props.name));

// resolvedIconComponent: Computed value derived from reactive state.
const resolvedIconComponent = computed(
  () => ICON_COMPONENT_MAP[resolvedIconKey.value] || CircleHelp,
);

// sizeClass: Computed value derived from reactive state.
const sizeClass = computed(() => {
  const normalizedSize = String(props.size ?? "md").trim().toLowerCase();
  if (normalizedSize === "sm") return "text-[0.95rem]";
  if (normalizedSize === "xl") return "text-[1.85rem]";
  if (normalizedSize === "lg") return "text-[1.35rem]";
  return "text-[1.12rem]";
});

// resolvedStrokeWidth: Increase icon weight to visually match previous MDI glyph density.
const resolvedStrokeWidth = computed(() => {
  const iconKey = resolvedIconKey.value;
  const normalizedSize = String(props.size ?? "md").trim().toLowerCase();
  const isTrainingIcon =
    iconKey === "training" ||
    iconKey === "sort-filter" ||
    iconKey === "mdi-tune-variant";

  if (isTrainingIcon) {
    if (normalizedSize === "sm") return 2.75;
    if (normalizedSize === "xl") return 3.65;
    if (normalizedSize === "lg") return 3.35;
    return 3.15;
  }

  if (normalizedSize === "sm") return 2.4;
  if (normalizedSize === "xl") return 3.2;
  if (normalizedSize === "lg") return 2.6;
  return 2.5;
});
</script>
