<!-- File: src/App.vue | Purpose: App Vue component. -->
<script setup>
import { RouterView } from "vue-router";

/*
Legacy shell logic is intentionally disabled.
Current pages render their own layout and sidebar.

import { computed, ref } from "vue";
import { useRoute } from "vue-router";

// isContentCollapsed: Reactive state bound to template behavior.
const isContentCollapsed = ref(false);
// route: Current route object (params/query/path info).
const route = useRoute();
// isChatLayout: Computed value derived from reactive state.
const isChatLayout = computed(
  () =>
    route.name === "chat" ||
    route.name === "data" ||
    route.name === "training" ||
    route.name === "dataList" ||
    route.name === "dataForm" ||
    route.name === "model"
);

// handleSidebarToggle: Function handling component workflow.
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
    <LegacySidebar @toggled="handleSidebarToggle" />
    <div class="content" id="content" :class="{ collapsed: isContentCollapsed }">
      <RouterView />
    </div>
  </div>
  -->
</template>
