<script setup>
//Imports

//Refs
const pattern = defineModel("pattern");
//Props $ Emit
</script>
<template>
  <div>
    <v-textarea
      bg-color="grey-lighten-4"
      label="Questions"
      v-model="pattern"
      row-height="25"
      rows="3"
      variant="solo-filled"
      auto-grow
      shaped
    >
    </v-textarea>
  </div>
</template>
<style scoped></style>