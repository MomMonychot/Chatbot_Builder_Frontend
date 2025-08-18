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
const dynamic = defineModel("dynamic"); //form is dynamic or not
const tag = defineModel("tag", { default: "" });
const patterns = defineModel("patterns", { default: "" });
const staticRes = defineModel("staticRes", { default: "" });
const dynamicRes = defineModel("dynamicRes", { default: "" });
const response = ref([]);

tag.value = parentData.data.tag;
patterns.value = parentData.data.patterns;
response.value = parentData.data.responses;

//check if data in dynamic or static
const checkDynamic = (data)=>{
  return data.value[0] &&
  typeof data.value[0] === "object" &&
  !data.value[0].hasOwnProperty("length");
}
dynamic.value = checkDynamic(response);

//set respond base on is2DArray
if (!dynamic.value) {
  //static
  staticRes.value = response.value;
} else if (dynamic.value) {
  dynamicRes.value = response.value;
}

//check of type change
const changeType = ()=>{
  //this function fire before v-model change dynamic value
  //so the value is revers

  //if default value is dynamic
  if(checkDynamic(response)){
    //dynamice to static
    if(dynamic.value){
      // console.log('dynamice to static')
      let data = []
      response.value.forEach(element => {
        data.push(...element.values);
      });
      staticRes.value = data
    }
  }
  //static to dynamic
  else{
    // console.log('static to dynamic')
    let values = []
    values.push(...response.value)
    dynamicRes.value = [{key:[],values:values}];
  }
}

//check if user input change
const originalPatterns = [...patterns.value]; // Store initial values
const originalTag = tag.value
//pattern change
const changePat = (index) => {
  console.log('changePat')
  return patterns.value[index] !== originalPatterns[index];
};
const changeTag= (tag)=>{
  console.log('changeTag')
  return tag !== originalTag
}

//check if any pattern change
const hasAnyChanges = computed(() => {
  console.log('hasAnyChanges')
  // return patterns.value.some((_, index) => changePat(index));
});
</script>
<style scoped>
.wrap-chips .v-chip {
  height: 1000px;
  min-height: 32px;
  white-space: normal !important; /* Allow text to wrap */
  max-width: 100%; /* Ensure the chip doesn't overflow */
  word-break: break-word; /* Break long words for better fit */
  padding: 20px;
}
.wrap-chips .v-chip__content {
  white-space: normal; /* Ensure the text inside the chip wraps */
}
.responseType{
  display: flex;
  align-items: center;
  margin-top: -5px;
  font-size: 18px;
  margin-bottom: 25px;
}
.checkbox {
  display: flex;
  align-items: center;
  margin-left: 10px;
}
</style>

<template>
  <v-form>
    <v-container>
      <v-expansion-panels>
        <v-expansion-panel>
          <!-- this show when the panel not yet expand -->
          <!-- :color="hasAnyChanges ? 'yellow-lighten-4' : ''" -->
          <v-expansion-panel-title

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
          <!-- this show when the panel expanded -->
          <v-expansion-panel-text>
            <v-row>
              <v-col>
                <h2>Question Tag</h2>
                <v-text-field
                  label="Tag"
                  :bg-color="
                    changeTag(tag) ? 'yellow-lighten-4' : 'grey-lighten-4'
                  "
                  v-model="tag"
                  variant="solo"
                  auto-grow
                  shaped
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <!-- pattern -->
              <v-col>
                <h2>Questions</h2>
                <div v-for="(item, index) in patterns" :key="index">
                  <v-textarea
                    :bg-color="
                      changePat(index) ? 'yellow-lighten-4' : 'grey-lighten-4'
                    "
                    label="Questions"
                    v-model="patterns[index]"
                    row-height="25"
                    rows="1"
                    variant="solo"
                    auto-grow
                    shaped
                  >
                  </v-textarea>
                </div>
              </v-col>
            </v-row>

            <!-- dynamic or static -->

              <div class="responseType">
                <b>Response Type:</b>
                <div class="checkbox">
                  <input type="checkbox" id="vehicle1" name="vehicle1" @click="changeType" v-model="dynamic">
                  <div class="checkbox">Dynamic</div>
                </div>
              </div>

            <!-- static respone -->
            <v-row v-if="!dynamic">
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

            <!-- dynamic -->
            <v-row
              v-else-if="dynamic"
              v-for="(res, index) in dynamicRes"
              :key="index"
            >
              <!-- key -->
              <v-col style="max-width: 400px">
                <h2>Keys</h2>
                <v-combobox
                  bg-color="grey-lighten-4"
                  label="Keys"
                  :items="dynamicRes[index].key"
                  v-model="dynamicRes[index].key"
                  variant="solo"
                  style="max-width: 365px"
                  chips
                  multiple
                ></v-combobox>
              </v-col>
              <v-col>
                <!-- dybamic respone -->
                <v-row>
                  <v-col>
                    <h2>Responses</h2>
                    <div v-for="(res,number) in dynamicRes[index].values" :key="number" style="margin-bottom: 15px;">
                      <QuillEditor
                        style="border: 0px"
                        theme="snow"
                        toolbar=""
                        v-model:content="dynamicRes[index].values[number]"
                        contentType="html"
                        placeholder="Responses"
                      ></QuillEditor>
                    </div>
                      
                  </v-col>
                </v-row>
              </v-col>
            </v-row>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-container>
  </v-form>
</template>
