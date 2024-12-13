<script setup>
// lang="ts"
import { RouterView } from "vue-router";
import { useTheme } from "vuetify";

const theme = useTheme();

// function toggleTheme() {
//   theme.global.name.value = theme.global.current.value.dark ? "light" : "dark";
// }
</script>

<template>
  <div>
    <v-toolbar :elevation="8" class="toolbar" color="#5cb874">
      <v-avatar size="large">
        <v-img
          alt="Avatar"
          src="../logo.png"
        ></v-img>
      </v-avatar>
      <v-spacer></v-spacer>
      <!-- <v-btn icon>
        <v-icon
          @click="toggleTheme"
          icon="mdi-brightness-4"
          size="large"
        ></v-icon>
      </v-btn> -->
    </v-toolbar>
  </div>

  <RouterView />
</template>
