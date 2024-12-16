<script setup>
//Imports
import { ref, computed } from "vue";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
//component
components: {
  QuillEditor;
}
//data
const parentData = defineProps(["data"]);
const dynamic = defineModel("dynamic");
const tag = defineModel("tag", { default: "" });
const patterns = defineModel("patterns", { default: "" });
// const keyData = defineModel("keyData", { default: "" });
const staticRes = defineModel("staticRes", { default: "" });
const dynamicRes = defineModel("dynamicRes", { default: "" });
const response = ref([]);
// const chip = ref(true)
tag.value = parentData.data.tag;
patterns.value = parentData.data.patterns;
response.value = parentData.data.responses;
const is2DArray =
  response.value[0] &&
  typeof response.value[0] === "object" &&
  !response.value[0].hasOwnProperty("length");
dynamic.value = is2DArray;

//set respond base on is2DArray
if (!is2DArray) {
  //static
  staticRes.value = response.value;
} else if (is2DArray) {
  dynamicRes.value = response.value;
  // console.log(dynamicRes.value)
}

const originalPatterns = [...patterns.value]; // Store initial values

const isChanged = (index) => {
  return patterns.value[index] !== originalPatterns[index];
};
// Add this computed property
const hasAnyChanges = computed(() => {
  return patterns.value.some((_, index) => isChanged(index));
});
</script>
<style scoped>

.wrap-chips .v-chip {
  height: auto;
  min-height: 32px;
  white-space: normal !important; /* Allow text to wrap */
  max-width: 100%; /* Ensure the chip doesn't overflow */
  word-break: break-word; /* Break long words for better fit */
}
.wrap-chips .v-chip__content {
  white-space: normal; /* Ensure the text inside the chip wraps */
}
</style>

<template>
  <v-form>
    <v-container>
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title
            :color="hasAnyChanges ? 'yellow-lighten-4' : ''"
          >
            <v-row no-gutters>
              <v-col class="d-flex justify-start" cols="4">
                Question Tag:
              </v-col>
              <v-col class="text-grey" cols="8">
                <v-fade-transition>
                  <span class="tagPreview">
                    {{ tag }}
                  </span>
                </v-fade-transition>
              </v-col>
            </v-row>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <v-row>
              <v-col>
                <v-text-field
                  label="Tag"
                  bg-color="grey-lighten-4"
                  v-model="tag"
                  variant="solo-filled"
                  auto-grow
                  shaped
                ></v-text-field>
                <v-checkbox
                  label="Dynamic"
                  color="success"
                  v-model="dynamic"
                ></v-checkbox>
              </v-col>
            </v-row>

            <!-- static -->
            <div v-if="!dynamic">
              <v-row>
                <!-- pattern -->
                <v-col>
                  <h2>Questions</h2>
                  <div v-for="(item, index) in patterns" :key="index">
                    <v-textarea
                      :bg-color="
                        isChanged(index) ? 'yellow-lighten-4' : 'grey-lighten-4'
                      "
                      label="Questions"
                      v-model="patterns[index]"
                      row-height="25"
                      rows="3"
                      variant="solo-filled"
                      auto-grow
                      shaped
                    >
                    </v-textarea>
                  </div>
                </v-col>
              </v-row>

              <v-row>
                <!-- respone -->
                <v-col>
                  <h2>Responses</h2>
                  <div
                    class="textBox"
                    v-for="(res, index) in staticRes"
                    :key="index"
                  >
                    <QuillEditor
                      style="border: 0px"
                      theme="snow"
                      toolbar=""
                      v-model:content="staticRes[index]"
                      contentType="html"
                      placeholder="Responses"
                    ></QuillEditor>
                  </div>
                </v-col>
              </v-row>
            </div>
            <!-- dynamic -->
            <div
              v-else-if="dynamic"
              v-for="(res, index) in dynamicRes"
              :key="index"
            >
              <v-row>
                <!-- key -->
                <v-col style="max-width: 400px">
                  <h2>Keys</h2>
                  <v-combobox
                    bg-color="grey-lighten-4"
                    label="Keys"
                    :items="dynamicRes[index].key"
                    variant="solo-filled"
                    class="wrap-chips"
                    style="max-width: 365px;"
                    chips
                    multiple
                  ></v-combobox>
                  <div v-for="(res, num) in dynamicRes[index].key" :key="num">
                    <v-chip
                      style="
                        height: auto;
                        min-height: 32px;
                        justify-content: center;
                        padding: 10px 15px;
                      "
                      class="ma-2 text-wrap"
                      closable
                      @click:close="chip = false"
                    >
                      {{ res }}
                    </v-chip>
                  </div>
                </v-col>
                <v-col>
                  <v-row>
                    <!-- pattern -->
                    <v-col>
                      <h2>Questions</h2>
                      <div v-for="(item, index) in patterns" :key="index">
                        <v-textarea
                          :bg-color="
                            isChanged(index)
                              ? 'yellow-lighten-4'
                              : 'grey-lighten-4'
                          "
                          label="Questions"
                          v-model="patterns[index]"
                          row-height="25"
                          rows="3"
                          variant="solo-filled"
                          auto-grow
                          shaped
                        >
                        </v-textarea>
                      </div>
                    </v-col>
                  </v-row>

                  <v-row>
                    <!-- respone -->
                    <v-col>
                      <h2>Responses</h2>
                      <div class="textBox">
                        <QuillEditor
                          style="border: 0px"
                          theme="snow"
                          toolbar=""
                          v-model:content="staticRes"
                          contentType="html"
                          placeholder="Responses"
                        ></QuillEditor>
                      </div>
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-container>
  </v-form>
</template>
