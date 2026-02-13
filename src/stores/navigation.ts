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
      data: '/',
      training: '/training'
    })
    // 2. Action: Update a specific category
    function setPath(category: keyof SavedPaths, path:string) {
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
