<script setup>
import responseBlock from "./responseBlock.vue";
import key from "./key.vue";
import { ref, onMounted, watch ,computed} from "vue";

const parentData = defineProps(["data"]);
const dynamic = defineModel("dynamic");
const tag = defineModel("tag", { default: "" });
const patterns = defineModel("patterns", { default: "" });

tag.value = parentData.data.tag;
patterns.value = parentData.data.patterns;

const response = ref([])
response.value = parentData.data.responses;
console.log(response.value)
const is2DArray = response.value[0] && typeof response.value[0] === 'object' && !response.value[0].hasOwnProperty('length');
dynamic.value = is2DArray

//set respond base on is2DArray
if(is2DArray){

}else if(!is2DArray){
  
}


// onMounted(() => {

// });
const originalPatterns = [...patterns.value]; // Store initial values

const isChanged = (index) => {
  return patterns.value[index] !== originalPatterns[index];
};
// Add this computed property
const hasAnyChanges = computed(() => {
  return patterns.value.some((_, index) => isChanged(index));
});
</script>
<style scoped></style>

<template>
  <v-form>
    <v-container>
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title :color="hasAnyChanges ? 'yellow-lighten-4' : ''">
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
                  <responseBlock></responseBlock>
                </v-col>
              </v-row>
            </div>
            <!-- dynamic -->
            <div v-else-if="dynamic">
              <v-row>
                <!-- key -->
                <v-col style="max-width: 400px">
                  <h2>Keys</h2>
                  <key></key>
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
                      <responseBlock></responseBlock>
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
