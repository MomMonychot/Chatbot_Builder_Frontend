import { defineStore } from "pinia";
import { ref } from "vue";

interface SavedPaths {
  data: string;
  training: string;
}

export const useNavStore = defineStore(
  "navigation",
  () => {
    const savedPaths = ref<SavedPaths>({
      data: '/dataset',
      training: '/train-model'
    });
    const sidebarCollapsed = ref(false);
    // 2. Action: Update a specific category
    function setPath(category: keyof SavedPaths, path:string) {
      if (Object.prototype.hasOwnProperty.call(savedPaths.value, category)) {
        savedPaths.value[category] = path;
      }
    }
    function setSidebarCollapsed(value: boolean) {
      sidebarCollapsed.value = Boolean(value);
    }
    function toggleSidebarCollapsed() {
      sidebarCollapsed.value = !sidebarCollapsed.value;
    }
    // This is the magic line that saves data to LocalStorage
    return {
      savedPaths,
      sidebarCollapsed,
      setPath,
      setSidebarCollapsed,
      toggleSidebarCollapsed,
    };
  },
  {
    persist: true,
  },
);
