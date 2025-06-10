<script setup>
//Imports

//Refs
const key = defineModel("key")
//Props $ Emit
</script>
<template>
  <div>
    <v-text-field
      label="Key"
      bg-color="grey-lighten-4"
      v-model="key"
      variant="solo-filled"
      auto-grow
      shaped
    ></v-text-field>
  </div>
</template>
<style scoped></style>
