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
 * Purpose: Map app icon names to Lucide components with consistent sizing.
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
  CheckCheck,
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
  Eye,
  EyeOff,
  Ellipsis,
  Eraser,
  FileArchive,
  History,
  Info,
  Italic,
  Link,
  LayoutGrid,
  List,
  ListOrdered,
  MapPin,
  MessageSquare,
  Merge,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  SquareChevronDown,
  SquareChevronUp,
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
  check: Check,
  "check-check": CheckCheck,
  close: X,
  "alert-triangle": AlertTriangle,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  "circle-help": CircleHelp,
  "arrow-right": ArrowRight,
  "arrow-up": ArrowUp,
  "circle-chevron-left": CircleChevronLeft,
  "circle-chevron-right": CircleChevronRight,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  chevronDown: ChevronDown,
  "chevron-down": ChevronDown,
  chevronUp: ChevronUp,
  "chevron-up": ChevronUp,
  ellipsis: Ellipsis,
  edit: Pencil,
  delete: Trash2,
  duplicate: Copy,
  export: Upload,
  import: Download,
  eye: Eye,
  "eye-off": EyeOff,
  "file-archive": FileArchive,
  chat: MessageSquare,
  history: History,
  data: Database,
  training: SlidersHorizontal,
  users: Users,
  bot: Bot,
  search: Search,
  info: Info,
  "map-pin": MapPin,
  merge: Merge,
  plus: Plus,
  menu: PanelRightOpen,
  "menu-open": PanelRightClose,
  "menu-close": PanelRightOpen,
  pause: CirclePause,
  "sort-ascending": ArrowUpWideNarrow,
  "sort-descending": ArrowDownWideNarrow,
  "sort-filter": SlidersHorizontal,
  "square-chevron-down": SquareChevronDown,
  "square-chevron-up": SquareChevronUp,
  "square-edit": SquarePen,
  settings: Settings,
  profile: CircleUserRound,
  bold: Bold,
  italic: Italic,
  underline: Underline,
  strikethrough: Strikethrough,
  list: List,
  "list-ordered": ListOrdered,
  "align-left": AlignLeft,
  "align-center": AlignCenter,
  "align-right": AlignRight,
  "align-justify": AlignJustify,
  link: Link,
  eraser: Eraser,
  grid: LayoutGrid,
};

const resolveIconKey = (rawName) => {
  const normalizedName = String(rawName ?? "").trim();
  if (!normalizedName) {
    return "circle-help";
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

// resolvedStrokeWidth: Keep icon weight visually consistent with the existing UI.
const resolvedStrokeWidth = computed(() => {
  const iconKey = resolvedIconKey.value;
  const normalizedSize = String(props.size ?? "md").trim().toLowerCase();
  const isTrainingIcon = iconKey === "training" || iconKey === "sort-filter";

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
