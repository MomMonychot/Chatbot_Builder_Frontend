<script setup>
import questionTag from "../components/questionTag.vue";
import questionUpdate from "../components/questionUpdate.vue";
import { ref, onMounted } from "vue";
import axios from "axios";

const fetchData = ref([]); //original data
const tags = ref([]);
const searchKey = ref();
const filteredData = ref([]); //data we show
// const searchText = () => {
//   //filter data base on the result we need
//   let result = fetchData.value.filter((item) =>
//     item.tag.toLowerCase().includes(searchKey.value.toLowerCase())
//   );
//   filteredData.value = result;
// };
const goback = () => {
    window.history.back();
};
const getData = async () => {
    const response = await axios.get('https://welcome-bass-thankful.ngrok-free.app/intents/?page=1&page_size=5&sort_by=tag&sort_order=asc', {
        withCredentials: true, //need for backend
        headers: {
            "Accept": "application/json"
        }
    });
    fetchData.value = await response.data.data;
    tags.value = fetchData.value.map((item) => item.tag);
    console.log(tags.value); 
    filteredData.value = fetchData.value;
  }
onMounted(async () => {
    try {
        getData();

    } catch (error) {
        console.error("Error fetching data:", error);
    }
});
</script>


<template>
    <div class="main-container">
    
        <div class="content-wrapper ">
    
            <div class="header">
    
                <h1 style="text-align: center;">Dataset</h1>
    
                <!-- <div class="btn-container">
    
              <button
    
                class="add-dataset-button"
    
                @click="goback"
    
              >
    
                Back
    
              </button>
    
            </div> -->
    
            </div>
    
            <v-container class="border-gray">
    
                <v-container>
    
                    <h2>Add New Data</h2>
    
                    <div style="display: flex; justify-content: end">
    
                        <v-btn>Submit</v-btn>
    
                    </div>
    
                </v-container>
    
                <questionTag></questionTag>
    
            </v-container>
    
            <v-container class="border-gray" style="margin-top: 10px">
    
                <!-- <v-container>
    
              <h2>Added Data</h2>
    
              <div class="topbar">
    
              <v-combobox
    
                bg-color="grey-lighten-4"
    
                label="Search Added Data"
    
                :items="tags"
    
                variant="solo"
    
                class="searchBox"
    
                v-model:search="searchKey"
    
                @update:search="searchText"
    
              ></v-combobox>
    
              <v-btn color="rgb(92, 184, 116)">Save</v-btn>
    
              </div>
    
            </v-container> -->
    
                <questionUpdate v-for="(question, index) in filteredData" :key="index+'-'+question.tag" :data="question"></questionUpdate>
    
            </v-container>
            
        </div>
    </div>
</template>
<style scoped>
.textcenter {
    text-align: center;
}

.add-dataset-button {
    background-color: white;
    color: black;
    padding: 0.625rem 1.25rem;
    border-radius: 0.375rem;
    border: solid 1px #ccc;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease-in-out;
    display: inline-block;
    margin-bottom: 20px;
}
.main-container{
  height: auto !important;
}
</style>
