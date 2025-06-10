<script setup>
import { ref } from 'vue';
import { RouterView } from "vue-router";

import Sidebar from "./components/sidebar.vue";

// This state variable now lives in the parent, where it belongs.
// It controls the layout of the parent's children.
const isContentCollapsed = ref(false);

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

  <div style="display: flex; justify-content: space-between;">
    <Sidebar @toggled="handleSidebarToggle"/>
    <div class="content" id="content" :class="{ 'collapsed': isContentCollapsed }">
      <RouterView />
    </div>
    
  </div>
  
</template>
