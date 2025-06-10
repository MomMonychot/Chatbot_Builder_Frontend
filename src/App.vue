<script setup>
// lang="ts"
import { RouterView } from "vue-router";

import Sidebar from "./components/sidebar.vue";


// import { useTheme } from "vuetify";
// const theme = useTheme();
// function toggleTheme() {
//   theme.global.name.value = theme.global.current.value.dark ? "light" : "dark";
// }
</script>

<template>

  <div style="display: flex; justify-content: space-between;">
    <Sidebar />
    <div class="content" id="content">
      <RouterView />
    </div>
    
  </div>
  
</template>
