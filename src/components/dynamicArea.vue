<template>
    <v-form>
      <v-container>
        <v-row>
          <!-- type -->
          <v-col>
            <v-combobox
              bg-color="grey-lighten-4"
              label="Question Type"
              v-model="type"
              :items="['California', 'Colorado']"
              variant="outlined"
              auto-grow
              shaped
            ></v-combobox>
          </v-col>
        </v-row>
  
        <v-row>
          <!-- pattern -->
  
          <v-col>
            <h1>Questions</h1>
  
            <v-textarea
              bg-color="grey-lighten-4"
              label="Questions"
              v-model="pattern"
              row-height="25"
              rows="3"
              variant="outlined"
              auto-grow
              shaped
            >
            </v-textarea>
          </v-col>
        </v-row>
  
        <v-row>
          <v-col>
            <h1>Responses</h1>
  
            <v-textarea
              bg-color="grey-lighten-4"
              label="Responses"
              v-model="responses"
              row-height="25"
              rows="3"
              variant="outlined"
              auto-grow
              shaped
            >
            </v-textarea>
          </v-col>
        </v-row>
      </v-container>
    </v-form>
  </template>
  <script setup>
  //Imports
  
  //Uses
  
  //Refs
  const type = defineModel("type");
  const pattern = defineModel("pattern");
  const responses = defineModel("responses");
  
  const data = {
    type: type,
    patterns: pattern.value,
    responses: responses.value,
  };
  
  //Props $ Emit
  
  //Computed
  
  //Mathods
  
  //Hooks
  </script>
  <style scoped></style>
  