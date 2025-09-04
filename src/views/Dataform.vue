<template>
  <div class="main-container">
    <div class="content-wrapper">
      <!-- Page Header -->
      <div class="page-header">
        <button @click="cancelEdit()" class="back-btn">
          <span class="icon-svg" v-html="backIconSVG"></span>
          Back
        </button>
        <div class="text-center" style="width: 100%">
          <h1>{{ isEditMode ? "Edit Tag" : "Add New Tag" }}</h1>
        </div>
      </div>

      <!-- Form -->
      <form @submit.prevent="isEditMode ? updateTag() : saveTag()">
        <div class="form-container">
          <!-- Tag Name -->
          <div class="form-section">
            <div class="form-group">
              <label for="tag-name-input" class="label"
                ><h3>Tag <span style="color: red">*</span></h3></label
              >
              <input
                id="tag-name-input"
                class="form-input"
                type="text"
                placeholder="e.g., Greeting"
                v-model="currentTag.name"
                required
              />
              <label for="tag-name-input" class="label"
                ><h3>Context Set</h3></label
              >
              <input
                id="tag-name-input"
                class="form-input"
                type="text"
                placeholder="e.g., Greeting"
                v-model="currentTag.context_set"
              />
              <label for="tag-name-input" class="label"
                ><h3>Context Filter</h3></label
              >
              <input
                id="tag-name-input"
                class="form-input"
                type="text"
                placeholder="e.g., Greeting"
                v-model="currentTag.context_filter"
              />
            </div>
          </div>

          <!-- Questions -->
          <div
            class="form-section section-container"
            :class="{ collapsed: collapsedSections.questions }"
          >
            <div class="section-header" @click="toggleSection('questions')">
              <span
                class="section-toggle-icon icon-svg"
                v-html="chevronDownSVG"
              ></span>
              <h3 style="width: 100%" class="text-center">Questions</h3>
            </div>
            <div class="section-content">
              <div id="questions-list">
                <div
                  v-for="(q, index) in currentTag.questions"
                  :key="index"
                  class="question-item"
                >
                  <textarea
                    class="form-input"
                    v-model="currentTag.questions[index]"
                    placeholder="Enter a user question or phrase"
                    required
                  ></textarea>
                  <button
                    class="delete-item-btn"
                    @click="removeQuestion(index)"
                  >
                    &times;
                  </button>
                </div>
              </div>
              <button class="add-more-btn mt-4" @click="addQuestion">
                + Add Question
              </button>
            </div>
          </div>

          <!-- Response Type -->
          <div class="form-section">
            <div class="form-group border-b pb-6">
              <label>Response Type</label>
              <div class="toggle-switch-container">
                <span>Normal</span>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="isDynamic" />
                  <span class="slider"></span>
                </label>
                <span>Dynamic</span>
              </div>
            </div>

            <!-- Normal Answers -->
            <div v-if="!isDynamic" class="mt-4">
              <h3>Answers</h3>
              <div id="answers-list">
                <div
                  v-for="(answer, index) in currentTag.answers"
                  :key="index"
                  class="answer-item"
                >
                  <div class="textBox">
                    <QuillEditor
                      style="border: 0px"
                      theme="snow"
                      toolbar=""
                      v-model:content="currentTag.answers[index]"
                      contentType="html"
                      placeholder="Enter a bot answer"
                    ></QuillEditor>
                  </div>
                  <button class="delete-item-btn" @click="removeAnswer(index)">
                    &times;
                  </button>
                </div>
              </div>
              <button class="add-more-btn" @click="addAnswer">
                + Add Answer
              </button>
            </div>

            <!-- Dynamic Answers -->
            <div v-else class="mt-4">
              <h3>Response Groups</h3>
              <div class="response-groups-container">
                <div
                  v-for="(group, gIndex) in currentTag.answerGroups"
                  :key="gIndex"
                  class="response-group-card section-container"
                  :class="{ collapsed: collapsedGroups.includes(gIndex) }"
                >
                  <div
                    class="response-group-header section-header"
                    @click="toggleGroup(gIndex)"
                  >
                    <h3>Response Group</h3>
                    <div class="header-actions">
                      <button
                        class="delete-item-btn delete-group-btn"
                        @click.stop="removeGroup(gIndex)"
                      >
                        &times;
                      </button>
                      <span
                        class="section-toggle-icon icon-svg"
                        v-html="chevronDownSVG"
                      ></span>
                    </div>
                  </div>
                  <div class="response-group-body section-content">
                    <!-- Keys -->
                    <div class="keys-section">
                      <h3>Keys</h3>
                      <div class="keys-list">
                        <div
                          v-for="(k, kIndex) in group.key"
                          :key="kIndex"
                          class="key-item"
                        >
                          <input
                            class="form-input"
                            v-model="
                              currentTag.answerGroups[gIndex].key[kIndex]
                            "
                            placeholder="Enter a key"
                          />
                          <button
                            class="delete-item-btn"
                            @click="removeKey(gIndex, kIndex)"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                      <button class="add-more-btn" @click="addKey(gIndex)">
                        + Add Key
                      </button>
                    </div>
                    <!-- Answers -->
                    <div class="answers-section">
                      <h3>Answers</h3>
                      <div class="answers-list">
                        <div
                          v-for="(ans, aIndex) in group.values"
                          :key="aIndex"
                          class="answer-item"
                        >
                          <div class="textBox">
                            <QuillEditor
                              style="border: 0px"
                              theme="snow"
                              toolbar=""
                              v-model:content="
                                currentTag.answerGroups[gIndex].values[aIndex]
                              "
                              contentType="html"
                              placeholder="Enter a bot answer"
                            ></QuillEditor>
                          </div>
                          <button
                            class="delete-item-btn"
                            @click="removeGroupAnswer(gIndex, aIndex)"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                      <button
                        class="add-more-btn"
                        @click="addGroupAnswer(gIndex)"
                      >
                        + Add Answer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <button class="add-more-btn mt-4" @click="addGroup">
                + Add Response Group
              </button>
            </div>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="page-footer-actions mt-6">
          <button class="secondary-action-button" @click="cancelEdit">
            Cancel
          </button>
          <button type="submit" class="primary-action-button">Save</button>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";

const router = useRouter(); // for go to other page
const route = useRoute(); // for accessing route parameters
const backIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" viewBox="0 0 1024 1024" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"/></svg>`;
const chevronDownSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>`;
// Determine if we are in edit mode based on route params
const tagName = route.params.tag ?? "";
const isEditMode = !!tagName;
const originalData = ref({});
// Reactive state
const currentTag = ref({
  name: "",
  responseType: "normal",
  questions: [""], //patterns
  answers: [""], //responses
  answerGroups: [], //for dynamic responses
});
const dbName = window.location.pathname.split("/")[2];

onMounted(async () => {
  //read data when in edit mode
  if (isEditMode) {
    const tag = await axios.get(
      `https://welcome-bass-thankful.ngrok-free.app/datasets/${dbName}/intents/${tagName}`,
      {
        withCredentials: true,
      }
    );
    const isObject = typeof tag.data.responses[0] === "object";
    originalData.value = JSON.parse(
      JSON.stringify({
        name: tag.data.tag,
        questions: tag.data.patterns,
        responseType: isObject ? "dynamic" : "normal",
        answerGroups: isObject ? tag.data.responses : [],
        answers: isObject ? [""] : tag.data.responses,
      })
    );

    currentTag.value = {
      name: tag.data.tag,
      questions: tag.data.patterns,
      responseType: isObject ? "dynamic" : "normal",
      answerGroups: isObject ? tag.data.responses : [],
      answers: isObject ? [""] : tag.data.responses,
    };
  }
});
// Cancel
function cancelEdit() {
  if (confirm("Are you sure you want to cancel?")) {
    router.back();
  }
}

const isDynamic = computed({
  //returns true if responseType is "dynamic"
  get: () => currentTag.value.responseType === "dynamic",
  //sets responseType to "dynamic" if true, otherwise "normal"
  set: (val) => {
    currentTag.value.responseType = val ? "dynamic" : "normal";
    // Ensure at least one answer group exists when switching to dynamic
    if (val && currentTag.value.answerGroups.length === 0) {
      addGroup();
    }
    // Ensure at least one answer exists when switching to normal
    if (!val && currentTag.value.answers.length === 0) {
      currentTag.value.answers = [""];
    }
  },
});

// vlidation
const cleanText = (text) => {
  text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, "")
    .trim();
};

function validateTag() {
  // --- Answers validation ---
  // if dynamic, each group must have at least one key and one answer
  if (isDynamic.value) {
    for (const group of currentTag.value.answerGroups) {
      const hasKey = group.key?.some((k) => k.trim()) ?? false;
      const hasAnswer = group.values?.some((a) => cleanText(a) !== "") ?? false;

      if (!hasKey || !hasAnswer) {
        alert("Each dynamic group must have at least one key and one answer.");
        return false;
      }
    }
  } else {
    // if normal, must have at least one non-empty answer
    const hasStaticAnswer = currentTag.value.answers.some(
      (a) => cleanText(a) !== ""
    );
    if (!hasStaticAnswer) {
      alert("At least one valid answer is required.");
      return false;
    }
  }
  // If all validations passed
  return true;
}

// Update tag
async function updateTag() {
  if (validateTag()) {
    // update tag
    const isChanged =
      JSON.stringify(originalData.value) !== JSON.stringify(currentTag.value);
    if (!isChanged) return alert("No changes detected. Nothing to save.");
    else if (isChanged) {
      // Determine changed fields
      const changedKeys = Object.keys(originalData.value).filter(
        (key) =>
          JSON.stringify(originalData.value[key]) !==
          JSON.stringify(currentTag.value[key])
      );
      console.log("Changed fields:", changedKeys);

      //change only name
      if (changedKeys.length === 1 && changedKeys[0] === "name") {
        await axios
          .patch(
            `https://welcome-bass-thankful.ngrok-free.app/intents/${tagName}/tag`,
            {
              new_tag: currentTag.value.name,
            },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            console.log(response);
            alert("Tag update successfully!");
            router.push("/");
          })
          .catch((error) => {
            console.log(error);
            alert(
              "An error occurred while updating the tag. Please try again."
            );
          });
      }
      //change only questions
      else if (changedKeys.length === 1 && changedKeys[0] === "questions") {
        await axios
          .patch(
            `https://welcome-bass-thankful.ngrok-free.app/intents/${tagName}/patterns`,
            {
              new_patterns: currentTag.value.questions,
            },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            console.log(response);
            alert("Tag update successfully!");
            router.push("/");
          })
          .catch((error) => {
            console.log(error);
            alert(
              "An error occurred while updating the tag. Please try again."
            );
          });
      }
      //change only answers and it is static
      else if (
        changedKeys.length === 1 &&
        changedKeys[0] === "answers" &&
        !isDynamic.value
      ) {
        await axios
          .patch(
            `https://welcome-bass-thankful.ngrok-free.app/intents/${tagName}/responses/static`,
            {
              new_responses: currentTag.value.answers,
            },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            console.log(response);
            alert("Tag update successfully!");
            router.push("/");
          })
          .catch((error) => {
            console.log(error);
            alert(
              "An error occurred while updating the tag. Please try again."
            );
          });
      }
      //change only answers and it is dynamic
      else if (
        changedKeys.length === 1 &&
        changedKeys[0] === "answerGroups" &&
        isDynamic.value
      ) {
        await axios
          .patch(
            `https://welcome-bass-thankful.ngrok-free.app/intents/${tagName}/responses/dynamic`,
            {
              new_responses: currentTag.value.answerGroups,
            },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            console.log(response);
            alert("Tag update successfully!");
            router.push("/");
          })
          .catch((error) => {
            console.log(error);
            alert(
              "An error occurred while updating the tag. Please try again."
            );
          });
      }
      //change multiple fields
      else if (changedKeys.length > 1) {
        console.log("Multiple fields changed, updating all.");
        console.log("Current Tag Data to be sent:", currentTag.value);

        await axios
          .put(
            "https://welcome-bass-thankful.ngrok-free.app/intents/" + tagName,
            {
              tag: currentTag.value.name,
              patterns: currentTag.value.questions,
              // if dynamic, send answerGroups, else send answers
              responses: isDynamic.value
                ? currentTag.value.answerGroups
                : currentTag.value.answers,
            },
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            console.log(response);
            alert("Tag update successfully!");
            router.push("/");
          })
          .catch((error) => {
            console.log(error);
            alert(
              "An error occurred while updating the tag. Please try again."
            );
          });
      }
    }
  }
}
// Save and edit
async function saveTag() {
  console.log("Saving tag:", currentTag.value);
  console.log("dbName:", dbName);
  // send to api
  if (validateTag()) {
    console.log("Tag is valid. Proceeding to save.");
    await axios
      .post(
        `https://welcome-bass-thankful.ngrok-free.app/datasets/${dbName}/intents/`,
        [
          {
            tag: currentTag.value.name,
            patterns: currentTag.value.questions,
            // if dynamic, send answerGroups, else send answers
            responses: isDynamic.value
              ? currentTag.value.answerGroups
              : currentTag.value.answers,
            content_set: currentTag.value.context_set || "",
            content_filter: currentTag.value.context_filter || "",
          },
        ],
        {
          withCredentials: true,
        }
      )
      .then((response) => {
        console.log(response);
        alert("Tag update successfully!");
        router.back();
      })
      .catch((error) => {
        console.log(error);
        console.log("Error data:", error);
        alert("An error occurred while updating the tag. Please try again.");
      });
  }
}

// Collapsible sections
const collapsedSections = ref({ questions: false });
const collapsedGroups = ref([]);

// --- Methods ---
function toggleSection(section) {
  collapsedSections.value[section] = !collapsedSections.value[section];
}

function toggleGroup(groupId) {
  const idx = collapsedGroups.value.indexOf(groupId);
  if (idx === -1) collapsedGroups.value.push(groupId);
  else collapsedGroups.value.splice(idx, 1);
}

// Questions
function addQuestion() {
  currentTag.value.questions.push("");
}
function removeQuestion(index) {
  currentTag.value.questions.splice(index, 1);
  if (currentTag.value.questions.length === 0) addQuestion();
}

// Normal answers
function addAnswer() {
  currentTag.value.answers.push("");
}
function removeAnswer(index) {
  currentTag.value.answers.splice(index, 1);
  if (currentTag.value.answers.length === 0) addAnswer();
}

// Dynamic groups
function addGroup() {
  currentTag.value.answerGroups.push({
    key: [""],
    values: [""],
  });
}
function removeGroup(index) {
  currentTag.value.answerGroups.splice(index, 1);
  if (currentTag.value.answerGroups.length === 0) addGroup();
}
function addKey(groupIndex) {
  currentTag.value.answerGroups[groupIndex].key.push("");
}
function removeKey(groupIndex, keyIndex) {
  currentTag.value.answerGroups[groupIndex].key.splice(keyIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].key.length === 0)
    addKey(groupIndex);
}
function addGroupAnswer(groupIndex) {
  currentTag.value.answerGroups[groupIndex].values.push("");
}
function removeGroupAnswer(groupIndex, answerIndex) {
  currentTag.value.answerGroups[groupIndex].values.splice(answerIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].values.length === 0)
    addGroupAnswer(groupIndex);
}
</script>
<style scoped>
/* --- General Page & Form Layout --- */
body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
  background-color: #f3f4f6;
  color: #333;
  margin: 0;
}

.main-content-area {
  padding: 1.5rem 2rem;
  max-width: 900px;
  margin: 2rem auto;
  background-color: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -2px rgba(0, 0, 0, 0.1);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 1rem;
}
.page-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.form-section {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
}
.form-group {
  margin-bottom: 1.5rem;
}
.form-group:last-child {
  margin-bottom: 0;
}
.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #374151;
  font-size: 1rem;
}

/* --- Form Inputs and Textareas --- */
.form-input,
.question-item textarea,
.key-item input,
.answer-item textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  box-sizing: border-box;
  background-color: #ffffff;
  color: #1f2937;
  font-family: inherit;
}
.question-item textarea,
.answer-item textarea {
  resize: vertical;
  min-height: 75px;
}
.form-input:focus,
.question-item textarea:focus,
.key-item input:focus,
.answer-item textarea:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}

/* --- Buttons --- */
.primary-action-button,
.secondary-action-button {
  background-color: #166534;
  color: white;
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: 1px solid transparent;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}
.primary-action-button:hover {
  background-color: #15803d;
}
.secondary-action-button {
  background-color: #ffffff;
  color: #374151;
  border-color: #d1d5db;
}
.secondary-action-button:hover {
  background-color: #f3f4f6;
}

.page-footer-actions {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* --- Dynamic Lists (Questions, Answers, Keys) --- */
.dynamic-list-section h3,
.response-group-body h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #374151;
  font-size: 1.1rem;
}
.question-item,
.key-item,
.answer-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}
.question-item textarea,
.key-item input,
.answer-item textarea {
  flex-grow: 1;
}
.key-item {
  align-items: center; /* Vertically align key input and button */
}
.delete-item-btn {
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
  margin-top: 5px;
}
.add-more-btn {
  background-color: #f3f4f6;
  color: #166534;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.15s ease;
  margin-top: 0.25rem;
}
.add-more-btn:hover {
  background-color: #e5e7eb;
}

/* --- Toggle Switch --- */
.toggle-switch-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.toggle-switch-container span {
  font-weight: 500;
  color: #374151;
  font-size: 0.9rem;
}
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
}
.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 20px;
}
.slider:before {
  position: absolute;
  content: "";
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}
input:checked + .slider {
  background-color: #166534;
}
input:checked + .slider:before {
  transform: translateX(16px);
}

/* --- Dynamic Response Groups --- */
.response-groups-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 1.5rem;
}
.response-group-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background-color: #fff;
}
.response-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
  cursor: pointer;
}
.response-group-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #1f2937;
  font-weight: 600;
}
.response-group-header .header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.response-group-header .delete-group-btn {
  position: static;
}
.response-group-body {
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

/* --- Collapsible Sections --- */

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  user-select: none;
  padding-bottom: 0.5rem;
}

.section-container.collapsed .section-content,
.response-group-card.collapsed .response-group-body {
  display: none;
}
.textBox {
  width: 100vw;
}
.section-toggle-icon {
  transition: transform 0.2s ease-in-out;
  color: #4b5563;
}
.section-container.collapsed .section-toggle-icon,
.response-group-card.collapsed .section-toggle-icon {
  transform: rotate(-90deg);
}
.main-container {
  height: 100%;
}
.back-btn {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  background-color: #e5e7eb;
  color: #374151;
  display: flex;
  align-items: center;
}
.back-btn:hover {
  background-color: #d1d5db;
}
.label {
  margin-top: 20px;
}
</style>
