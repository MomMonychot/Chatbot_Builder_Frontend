<script setup>
const type = defineModel("type", { default: "" });
const pattern = defineModel("pattern");
const responses = defineModel("responses");

const data = {
  type: type,
  patterns: pattern,
  responses: responses,
};
function saveDataToFile() {
  const plainData = {
    type: type._value,
    patterns: pattern._value.split("\n").filter(line => line.trim() !== ""),
    responses: responses._value.split("\n").filter(line => line.trim() !== ""),
  };
  console.log(plainData)
  // Convert the data object to a JSON string
  const jsonData = JSON.stringify(plainData, null, 2);

  // Create a Blob from the JSON data
  const blob = new Blob([jsonData], { type: 'text/plain' });

  // Create a link element
  const link = document.createElement('a');

  // Create a URL for the Blob and set it as the href attribute
  link.href = URL.createObjectURL(blob);

  // Set the download attribute with a filename
  link.download = 'data.txt';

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
  <v-btn @click="saveDataToFile">download json</v-btn>
  <v-form>
    <v-container>
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title>
            <template v-slot>
              <v-row no-gutters>
                <v-col class="d-flex justify-start" cols="4">
                  Question Type:
                </v-col>
                <v-col class="text-grey" cols="8">
                  <v-fade-transition leave-absolute>
                    <span>
                      {{ type }}
                    </span>
                  </v-fade-transition>
                </v-col>
              </v-row>
            </template>
          </v-expansion-panel-title>

          <v-expansion-panel-text>
            <v-row>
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
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-container>
  </v-form>
</template>
