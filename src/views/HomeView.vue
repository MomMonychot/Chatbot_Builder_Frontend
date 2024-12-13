<script setup>
import questionTag from "../components/questionTag.vue";
import questionUpdate from "../components/questionUpdate.vue";
import { ref, onMounted} from 'vue';

let fetchData = ref([]);

const tags=ref([]);


onMounted(async () => {
  const getTag = (data)=>{
    tags.value = data.map(item => item.tag)
  }

  try {
    const response = await fetch("/test.json");
    const data = await response.json();
    fetchData.value = data.intents;
    getTag(fetchData.value)
  } catch (error) {
    console.error("Error fetching data:", error);
  }
});
</script>

<template>
  <div class="inputbox">
    <h1 class="textcenter">Dataset</h1>
    <v-container class="topbar">
      <!-- @click="saveDataToFile" -->
      <v-btn
        style="height: 56px; text-transform: none; margin-right: 10px"
        >Download JSON</v-btn
      >
      <!-- v-model="search" -->
      <v-combobox
        bg-color="grey-lighten-4"
        label="Search"
        :items="tags"
        variant="outlined"
        class="txt13"
        style="max-width: 300px"
      ></v-combobox>
    </v-container>
    <questionTag></questionTag>
    <questionUpdate v-for="(question,index) in fetchData" :key="index" :data="question"></questionUpdate>
  </div>
</template>
<style scoped>
.inputbox {
  margin: 20px;
}
.textcenter {
  text-align: center;
}
</style>