<!-- File: src/components/sidebar.vue | Purpose: sidebar reusable UI component. -->
<template>
  <!-- Legacy sidebar component kept for reference. Active layout uses AppShell + AppSidebar. -->
  <!-- The root element no longer needs an ID if not used elsewhere -->
  <div class="fixed flex h-screen">
    <!-- 
      - The 'collapsed' class is now dynamically bound using :class.
      - Vue will automatically add or remove the class when 'isSidebarOpen' changes.
    -->
    <aside
      id="app-sidebar"
      class="relative flex h-full shrink-0 flex-col overflow-hidden bg-green-800 text-white shadow-lg transition-[width,padding] duration-300 ease-in-out"
      :class="isSidebarOpen ? 'w-[230px]' : 'w-[72px]'"
    >
      <div class="mx-5 mt-5 self-center">
        <!-- The 'collapsed' class is also bound here -->
        <img
          src="/logo.png"
          alt="Company Logo"
          class="transition-[width,height] duration-300 ease-in-out"
          :class="isSidebarOpen ? 'h-[90px] w-[90px]' : 'h-[55px] w-[55px]'"
        />
      </div>
      <div
        class="mx-2.5 mb-[15px] mt-[-15px] text-center text-[#c3973f] [font-family:'NotoSans_Regular','mef1','Arial',sans-serif,'Times New Roman',TimesNewRomanPSMT,'Times New Roman Bold',TimesNewRomanPS-BoldMT,'Times New Roman Italic']"
      >
        <h3 class="text-lg" v-if="isSidebarOpen">Fintech Center of FSA</h3>
        <h4 class="text-lg" v-else>FTC</h4>
      </div>
      <nav class="grow overflow-x-hidden overflow-y-auto px-4 py-2">
        <ul class="m-0 list-none p-0">
          <li
            v-for="item in sidebarItemsData"
            :key="item.id"
            class="relative my-1"
          >
            <div
              v-if="item.id === currentSelectedItemId"
              class="absolute right-[-8px] top-1/2 h-0 w-0 -translate-y-1/2 border-y-[10px] border-y-transparent border-l-[10px] border-l-slate-100 transition-[opacity,visibility] duration-150"
              :class="{ 'invisible opacity-0': !isSidebarOpen }"
            ></div>
            <button
              class="flex w-full items-center gap-3 whitespace-nowrap rounded-lg border-none bg-transparent text-left text-[0.95rem] transition-[background-color,color,padding] duration-150 ease-in-out focus:outline-none"
              :class="[
                item.id === currentSelectedItemId
                  ? 'bg-slate-100 font-semibold text-green-800 shadow-md'
                  : 'text-emerald-200 hover:bg-green-700 hover:text-white',
                isSidebarOpen ? 'p-3' : 'justify-center px-2 py-3',
              ]"
              :aria-label="item.label"
              role="button"
              @click="handleSelectItem(item.id)"
            >
              <!-- v-html is used to render the SVG string. It's safe here as we control the SVG source. -->
              <span class="h-6 w-6 shrink-0" v-html="item.icon"></span>
              <span v-if="isSidebarOpen">{{ item.label }}</span>
            </button>
          </li>
        </ul>
      </nav>

      <!--
        - @click toggles the sidebar's state.
        - The button's content (icon and text) is now rendered conditionally with v-if/v-else.
        - ARIA attributes are dynamically bound to reflect the current state.
      -->
      <button
        class="flex w-full shrink-0 items-center border-none border-b border-b-green-700 bg-transparent text-emerald-200 transition-[background-color,color] duration-150 ease-in-out hover:bg-green-700 hover:text-white focus:outline-none"
        :class="isSidebarOpen ? 'justify-start gap-3 px-4 py-3.5' : 'justify-center px-2 py-3.5'"
        :aria-expanded="isSidebarOpen"
        :aria-label="isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
        @click="toggleSidebar"
      >
        <template v-if="isSidebarOpen">
          <span class="h-6 w-6 shrink-0" v-html="collapseIcon"></span>
          <span class="text-[0.95rem]">Collapse</span>
        </template>
        <template v-else>
          <span class="h-6 w-6 shrink-0" v-html="expandIcon"></span>
        </template>
      </button>
    </aside>
  </div>
</template>

<script setup>
/**
 * Purpose: Legacy sidebar implementation kept for reference only.
 * Used by: Not used by active shell; preserved as deprecated component.
 * Created for: Retain old implementation safely during UI migration.
 */
import { ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useNavStore } from "@/stores/navigation";

// --- STATE ---
const router = useRouter();
// route: Current route object (params/query/path info).
const route = useRoute();
// emit: Event emitter for this component.
const emit = defineEmits(["toggled"]);
// isSidebarOpen: Reactive state bound to template behavior.
const isSidebarOpen = ref(true); // Sidebar is open by default
// navStore: Local value/helper used by this component.
const navStore = useNavStore();
// Legacy component: avoid direct window usage even in deprecated code.
const initialHead = route.path.split("/")[1] || "data";
const currentSelectedItemId = ref(
  initialHead === "train-model" || initialHead === "model"
    ? "training"
    : initialHead,
);

// Watch for route changes to update the selected item
watch(
  () => route.path, // or route.fullPath
  (newPath) => {
    const head = newPath.split("/")[1] || "data";
    currentSelectedItemId.value =
      head === "train-model" || head === "model" ? "training" : head;
  },
);

// --- DATA ---
// Store static data like this. It doesn't need to be reactive itself.
const sidebarItemsData = [
  {
    id: "data",
    label: "Data",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke-width="3.8" stroke="currentColor" class="icon-svg" viewBox="0 0 64 64"><path d="M56 16v32c0 4.42-10.75 8-24 8S8 52.42 8 48V16c0-4.42 10.75-8 24-8s24 3.58 24 8z"></path><path d="M56 16c0 4.42-10.75 8-24 8S8 20.42 8 16"></path><path d="M56 32c0 4.42-10.75 8-24 8S8 36.42 8 32"></path></svg>`,
  },
  {
    id: "training",
    label: "Training",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 22V11" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M19 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 22V17" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 13V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 22V11"  stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M5 7V2" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M3 11H7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M17 11H21" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M10 13H14" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
  {
    id: "chat",
    label: "Chat",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="icon-svg" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke-width="1.5"stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
];

// collapseIcon: Local state/helper used by this component.
const collapseIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" /></svg>`;
// expandIcon: Local state/helper used by this component.
const expandIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 4.5l7.5 7.5-7.5 7.5m6-15l7.5 7.5-7.5 7.5" /></svg>`;

// --- METHODS ---

function handleSelectItem(itemId) {
  if (itemId === currentSelectedItemId.value) return;
  currentSelectedItemId.value = itemId;

  const savedPath = navStore.savedPaths[itemId];

  // 1. "Reset to default" logic: if clicking the tab you're already on
  if (route.path === savedPath) {
    const defaults = { data: "/", training: "/training" };
    if (defaults[itemId]) navStore.setPath(itemId, defaults[itemId]);
    router.push(navStore.savedPaths[itemId]);
    return;
  }

  // 2. Logic Mapping: Define which "heads" allow for history redirection
  const redirectConfig = {
    data: { allowed: ["data-list", "data-form"], fallback: "/" },
    training: { allowed: ["model", "train-model"], fallback: "/training" },
  };

  const config = redirectConfig[itemId];

  if (config) {
    const saveHead = savedPath.split("/")[1];
    // If head is valid, go to saved path, otherwise go to fallback
    const target = config.allowed.includes(saveHead)
      ? savedPath
      : config.fallback;
    router.push(target);
  } else {
    // 3. General navigation (chat, etc.)
    router.push("/" + itemId);
  }
}

// toggleSidebar: Function handling component workflow.
function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
  // Emit the 'toggled' event and pass the new state as the payload
  emit("toggled", isSidebarOpen.value);
}
</script>
