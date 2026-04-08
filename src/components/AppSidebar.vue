<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside class="left-nav" aria-label="Primary Navigation">
    <div class="sidebar-top">
      <nav class="nav-list">
        <button
          v-for="item in sidebarItems"
          :key="item.id"
          type="button"
          class="nav-item"
          :class="{ active: currentSelectedItemId === item.id }"
          @click="handleSelectItem(item.id)"
        >
          <span class="nav-icon">
            <AppIcon :name="resolveIconName(item)" size="lg" />
          </span>
          <span class="nav-label">{{ item.label }}</span>
        </button>
      </nav>
    </div>

    <button
      v-if="props.showLogin"
      type="button"
      class="login-btn"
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
  if (segment === "model") {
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
    training: { allowed: ["model"], fallback: "/training" },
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

<style scoped>
.left-nav {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0 10px 12px;
}

.sidebar-top {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.nav-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-top: 0;
  padding: 0;
}

.nav-item {
  width: 100%;
  min-height: 72px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 7px 4px;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    box-shadow 160ms ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.nav-item.active {
  background: #ffffff;
  color: #d2a64f;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.nav-icon :deep(.app-icon) {
  font-size: 1.5rem;
  line-height: 1;
}

.nav-label {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
  font-family: inherit;
}

.login-btn {
  width: 100%;
  border: 1px solid #fff;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 8px 0;
  cursor: pointer;
}

@media (max-width: 980px) {
  .left-nav {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    padding: 8px 8px 10px;
    gap: 10px;
    min-width: 0;
  }

  .sidebar-top {
    width: 100%;
    flex: 1 1 auto;
    min-width: 0;
    flex-direction: row;
    align-items: center;
    gap: 10px;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .nav-list {
    flex-direction: row;
    align-items: center;
    margin-top: 0;
    width: max-content;
    min-width: max-content;
    flex-wrap: nowrap;
  }

  .nav-item {
    width: 80px;
    min-height: 58px;
    flex: 0 0 auto;
  }

  .login-btn {
    display: none;
  }
}

@media (max-width: 768px) {
  .login-btn {
    display: none;
  }
}
</style>
