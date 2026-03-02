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
          <span class="nav-icon" v-html="item.icon" />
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
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useNavStore } from "@/stores/navigation";

const emit = defineEmits(["navigate", "login"]);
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

const route = useRoute();
const router = useRouter();
const navStore = useNavStore();

const defaultSidebarItems = [
  {
    id: "data",
    label: "Data",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke-width="3.8" stroke="currentColor" class="icon-svg" viewBox="0 0 64 64"><path d="M56 16v32c0 4.42-10.75 8-24 8S8 52.42 8 48V16c0-4.42 10.75-8 24-8s24 3.58 24 8z"></path><path d="M56 16c0 4.42-10.75 8-24 8S8 20.42 8 16"></path><path d="M56 32c0 4.42-10.75 8-24 8S8 36.42 8 32"></path></svg>`,
  },
  {
    id: "training",
    label: "Training",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 22V11" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M19 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 22V17" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 13V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M5 22V11" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M5 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M3 11H7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M17 11H21" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path><path d="M10 13H14" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
  {
    id: "chat",
    label: "Chat",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="icon-svg" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
];

const sidebarItems = computed(() => {
  return Array.isArray(props.items) && props.items.length > 0
    ? props.items
    : defaultSidebarItems;
});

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

const handleSelectItem = (itemId) => {
  emit("navigate", itemId);

  const defaults = { data: "/", training: "/training", chat: "/chat" };

  // Clicking the currently active feature tab should reset to its root page.
  if (itemId === currentSelectedItemId.value) {
    const defaultTarget = defaults[itemId] ?? `/${itemId}`;
    if ((itemId === "data" || itemId === "training") && route.path !== defaultTarget) {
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
    const target = config.allowed.includes(saveHead) ? savedPath : config.fallback;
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
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.nav-item.active {
  background: #ffffff;
  color: #d2a64f;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.nav-icon :deep(svg) {
  width: 24px;
  height: 24px;
  display: block;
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
