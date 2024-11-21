<script setup>
//Imports
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
//component
components: {
  QuillEditor;
}
//Refs
const response = defineModel("response");
//Props $ Emit
</script>
<template>
  <div class="textBox">
    <QuillEditor
      style="border: 0px"
      theme="snow"
      toolbar=""
      v-model:content="response"
      contentType="html"
      placeholder="Responses"
    ></QuillEditor>
  </div>

</template>
<style scoped></style>
