import { defineStore } from "pinia";
import { ref } from "vue";

export const useNavStore = defineStore(
  "navigation",
  () => {
    const savedPaths = ref({
      data: "/",
      training: "/training",
    }); // Default fallback
    // 2. Action: Update a specific category
    function setPath(category, path) {
      if (savedPaths.value.hasOwnProperty(category)) {
        savedPaths.value[category] = path;
      }
    }
    // This is the magic line that saves data to LocalStorage
    return { savedPaths, setPath };
  },
  {
    persist: true,
  },
);
