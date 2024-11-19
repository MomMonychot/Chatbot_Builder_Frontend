<script setup lang="ts">
  import staticArea from '../components/staticArea.vue'
  import dynamicArea from '../components/dynamicArea.vue'
</script>

<template>
    <div class="inputbox">
      <h1 class="textcenter">Dataset</h1>
      <staticArea></staticArea>
      <!-- <dynamicArea :display=none></dynamicArea> -->
    </div>
</template>
<style scoped>
 .inputbox{
  margin: 20px;
 }
 .textcenter{
  text-align: center;
 }
</style>
