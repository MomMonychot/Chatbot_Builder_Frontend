<script setup>
import questionTag from "../components/questionTag.vue";
import questionUpdate from "../components/questionUpdate.vue";
import { ref, onMounted } from "vue";

const fetchData = ref([]); //original data
const tags = ref([]);
const searchKey = ref();
const filteredData = ref([]);//data we show
const searchText = () => {
  //filter data base on the result we need
  let result = fetchData.value.filter((item) =>
    item.tag.toLowerCase().includes(searchKey.value.toLowerCase())
  );
  filteredData.value = result;
  console.log(result)
  console.log(filteredData.value)
};
onMounted(async () => {
  try {
    const response = await fetch("/test.json");
    const data = await response.json();
    fetchData.value = data.intents;
    tags.value = fetchData.value.map((item) => item.tag);
    filteredData.value = fetchData.value
  } catch (error) {
    console.error("Error fetching data:", error);
  }
});
</script>

<template>
  <div class="inputbox">
    <h1 class="textcenter">Dataset</h1>
    <v-container class="border-gray">
      <v-container>
        <h2>Add New Data</h2>
        <div style="display: flex; justify-content: end">
          <v-btn color="rgb(92, 184, 116)">Submit</v-btn>
        </div>
      </v-container>
      <questionTag></questionTag>
    </v-container>

    <v-container class="border-gray" style="margin-top: 10px">
      <v-container>
        <h2>Added Data</h2>
        <div class="topbar">
          <v-combobox
            bg-color="grey-lighten-4"
            label="Search Added Data"
            :items="tags"
            variant="solo"
            class="searchBox"
            v-model:search="searchKey"
            @input="searchText"
          ></v-combobox>
          <v-btn color="rgb(92, 184, 116)">Save</v-btn>
        </div>
      </v-container>
      <questionUpdate v-for="(question, index) in filteredData" :key="index+'-'+question.tag" :data="question"></questionUpdate>
    </v-container>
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
