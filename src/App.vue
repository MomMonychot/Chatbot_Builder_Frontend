<script setup>
import { computed, ref } from "vue";
import { RouterView, useRoute } from "vue-router";
import Sidebar from "./components/sidebar.vue";
import AppDialogHost from "./components/AppDialogHost.vue";

// This state variable now lives in the parent, where it belongs.
// It controls the layout of the parent's children.
const isContentCollapsed = ref(false);
const route = useRoute();
const isChatLayout = computed(
  () =>
    route.name === "chat" ||
    route.name === "data" ||
    route.name === "training" ||
    route.name === "dataList" ||
    route.name === "dataForm" ||
    route.name === "model"
);

// This function receives the payload (the true/false value) from the sidebar's event.
function handleSidebarToggle(isSidebarNowOpen) {
  // Update the parent's state based on the child's state.
  isContentCollapsed.value = !isSidebarNowOpen;
}

// import { useTheme } from "vuetify";
// const theme = useTheme();
// function toggleTheme() {
//   theme.global.name.value = theme.global.current.value.dark ? "light" : "dark";
// }
</script>

<template>
  <RouterView v-if="isChatLayout" />
  <div v-else style="display: flex; justify-content: space-between">
    <Sidebar @toggled="handleSidebarToggle" />
    <div class="content" id="content" :class="{ collapsed: isContentCollapsed }">
      <RouterView />
    </div>
  </div>
  <AppDialogHost />
</template>
