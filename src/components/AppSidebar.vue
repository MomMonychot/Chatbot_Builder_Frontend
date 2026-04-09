<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside
    class="flex flex-col justify-between px-[10px] pb-3 max-[980px]:min-w-0 max-[980px]:flex-row max-[980px]:items-center max-[980px]:justify-start max-[980px]:gap-2.5 max-[980px]:px-2 max-[980px]:pb-2.5 max-[980px]:pt-2"
    aria-label="Primary Navigation"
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
          class="flex w-full min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border-0 bg-transparent px-1 py-[7px] text-[var(--white)] transition-[background-color,color,box-shadow] duration-150 hover:bg-white/15 max-[980px]:h-auto max-[980px]:w-20 max-[980px]:min-h-[58px] max-[980px]:shrink-0"
          :class="{
            'bg-white text-[#d2a64f] shadow-[0_8px_18px_rgba(15,23,42,0.2)]':
              currentSelectedItemId === item.id,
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

    <button
      v-if="props.showLogin"
      type="button"
      class="w-full cursor-pointer rounded-[10px] border border-white bg-black/15 px-0 py-2 text-[0.9rem] font-bold text-white max-[980px]:hidden"
      @click="$emit('login')"
    >
      {{ props.loginLabel }}
    </button>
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
import AppIcon from "./ui/AppIcon.vue";
import { useNavStore } from "@/stores/navigation";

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
    default: "Log In",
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

// defaultSidebarItems: Constant options/config data for this component.
const defaultSidebarItems = [
  {
    id: "data",
    label: "Data",
    iconName: "data",
  },
  {
    id: "training",
    label: "Training",
    iconName: "training",
  },
  {
    id: "chat",
    label: "Chat",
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
  return Array.isArray(props.items) && props.items.length > 0
    ? props.items
    : defaultSidebarItems;
});

// currentSelectedItemId: Computed value derived from reactive state.
const currentSelectedItemId = computed(() => {
  const segment = String(route.path ?? "").split("/")[1] ?? "";
  if (segment === "" || segment === "data-list" || segment === "data-form") {
    return "data";
  }
  if (segment === "model" || segment === "train-model") {
    return "training";
  }
  return segment;
});

// handleSelectItem: Helper function used by this component.
const handleSelectItem = (itemId) => {
  emit("navigate", itemId);

  const defaults = { data: "/", training: "/training", chat: "/chat" };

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
    data: { allowed: ["data-list", "data-form"], fallback: "/" },
    training: { allowed: ["model", "train-model"], fallback: "/training" },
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
