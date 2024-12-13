<script setup>
const tage = defineModel("tage", { default: "" });
const search = defineModel("search");
import responseBlock from "./responseBlock.vue";
import key from "./key.vue";
const dynamic = defineModel("dynamic");

let numPattern = 2;

const patterns = [null, null, null];
function saveDataToFile() {
  const plainData = {
    tage: tage._value,
    patterns: pattern._value,
    responses: responses._value
      .split("\n")
      .filter((line) => line.trim() !== ""),
  };
  console.log(plainData);
  // Convert the data object to a JSON string
  const jsonData = JSON.stringify(plainData, null, 2);

  // Create a Blob from the JSON data
  const blob = new Blob([jsonData], { type: "text/plain" });

  // Create a link element
  const link = document.createElement("a");

  // Create a URL for the Blob and set it as the href attribute
  link.href = URL.createObjectURL(blob);

  // Set the download attribute with a filename
  link.download = "data.txt";

  // Append the link to the body
  document.body.appendChild(link);

  // Programmatically click the link to trigger the download
  link.click();

  // Remove the link from the document
  document.body.removeChild(link);
}
</script>
<style scoped></style>

<template>
  <v-form>
    <v-container>
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title>
            <template v-slot>
              <v-row no-gutters>
                <v-col class="d-flex justify-start" cols="4">
                  Question Tage:
                </v-col>
                <v-col class="text-grey" cols="8">
                  <v-fade-transition>
                    <span class="tagPreview">
                      {{ tage }}
                    </span>
                  </v-fade-transition>
                </v-col>
              </v-row>
            </template>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <v-row>
              <v-col>
                <v-text-field
                  label="Tage"
                  bg-color="grey-lighten-4"
                  v-model="tage"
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
                  <!-- v-model="patterns[index]" -->
                  <v-textarea
                    bg-color="grey-lighten-4"
                    label="Questions"
                    row-height="25"
                    rows="3"
                    variant="solo-filled"
                    auto-grow
                    shaped
                  >
                  </v-textarea>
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
                      <!-- v-model="patterns[index]" -->
                      <v-textarea
                        bg-color="grey-lighten-4"
                        label="Questions"
                        row-height="25"
                        rows="3"
                        variant="solo-filled"
                        auto-grow
                        shaped
                      ></v-textarea>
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
