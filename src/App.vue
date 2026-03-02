<script setup>
import { RouterView } from "vue-router";
import AppDialogHost from "./components/AppDialogHost.vue";

/*
Legacy shell logic is intentionally disabled.
Current pages render their own layout and sidebar.

import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import Sidebar from "./components/sidebar.vue";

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

function handleSidebarToggle(isSidebarNowOpen) {
  isContentCollapsed.value = !isSidebarNowOpen;
}
*/
</script>

<template>
  <RouterView />
  <!-- Legacy shell (disabled) -->
  <!--
  <RouterView v-if="isChatLayout" />
  <div v-else style="display: flex; justify-content: space-between">
    <Sidebar @toggled="handleSidebarToggle" />
    <div class="content" id="content" :class="{ collapsed: isContentCollapsed }">
      <RouterView />
    </div>
  </div>
  -->
  <AppDialogHost />
</template>
