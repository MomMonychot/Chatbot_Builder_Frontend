<script setup>
import questionTag from "../components/questionTag.vue";
import questionUpdate from "../components/questionUpdate.vue";
import { ref, onMounted } from "vue";

const fetchData = ref([]);
const tags = ref([]);
const searchKey = ref();
const searchText = () => {
  let result = tags.value.filter((tag) =>
    tag.toLowerCase().includes(searchKey.value.toLowerCase())
  );
  console.log(fetchData.value);
  console.log(result);
  // // Filter data array based on tags
  // const filteredData = fetchData.value.filter(item => tags.value.includes(item.tag));
  // console.log(filteredData);
};
onMounted(async () => {

  try {
    const response = await fetch("/test.json");
    const data = await response.json();
    fetchData.value = data.intents;
    tags.value = fetchData.value.map((item) => item.tag);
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
      <questionUpdate
        v-for="(question, index) in fetchData"
        :key="index"
        :data="question"
      ></questionUpdate>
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
