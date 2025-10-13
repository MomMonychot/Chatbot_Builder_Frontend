<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="chat-header-controls">
        <h1>Chat</h1>
        <div class="model-selector-wrapper">
          <label for="chat-model-selector" class="sr-only"
            >Select Chat Model</label
          >
          <select
            id="chat-model-selector"
            class="chat-model-dropdown"
            v-model="selectedChatModelId"
            aria-label="Select Chat Model"
          >
            <option
              v-for="model in availableChatModels"
              :key="model.model_id"
              :value="model.model_id"
            >
              <span v-if="model.display_name">{{ model.display_name }}</span>
              <span v-else>{{ model.model_type }}  {{ model.model_id }}</span>
            </option>
          </select>
        </div>
      </div>
      <div class="chat-page-container">
        <div
          ref="chatMessagesContainerRef"
          id="chat-messages-area"
          class="chat-messages-container"
          role="log"
          aria-live="polite"
        >
          <div
            v-for="message in messages"
            :key="message.id"
            class="chat-message"
            :class="
              message.sender === 'user' ? 'user-message' : 'system-message'
            "
          >
            <div class="chat-bubble" v-html="message.text"></div>
          </div>
        </div>
        <div class="chat-input-area">
          <input
            type="text"
            id="chat-input-field"
            class="chat-input"
            placeholder="Type your message..."
            aria-label="Chat message input"
            v-model="newMessage"
            @keypress.enter="sendMessage"
          />
          <button
            id="chat-send-btn"
            class="chat-send-button"
            aria-label="Send message"
            @click="sendMessage"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              class="send-icon-svg"
            >
              <path
                d="M3.105 3.105a1.5 1.5 0 012.007-.101l11.162 5.073a1.5 1.5 0 010 2.846L5.112 17.002a1.5 1.5 0 01-2.007-.101l-.096-.137a1.5 1.5 0 01.03-.207L4.47 3.44A1.5 1.5 0 013.105 3.105z"
              />
            </svg>
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { ref, onMounted, nextTick, watch } from "vue";

const messages = ref([]);
const newMessage = ref("");
const chatMessagesContainerRef = ref(null);

const availableChatModels = ref();
const selectedChatModelId = ref();

const scrollToBottom = async () => {
  await nextTick();
  if (chatMessagesContainerRef.value) {
    chatMessagesContainerRef.value.scrollTop =
      chatMessagesContainerRef.value.scrollHeight;
  }
};

const addMessage = (sender, text) => {
  messages.value.push({
    id: Date.now() + Math.random(), // Ensure unique key
    sender,
    text,
  });
  scrollToBottom();
};

const sendMessage = async () => {
  const text = newMessage.value.trim();
  if (text) {
    addMessage("user", text);
    newMessage.value = "";
    console.log(`Message sent using model: ${selectedChatModelId.value}`);

    const respone = await axios.post(
      "https://welcome-bass-thankful.ngrok-free.app/chatbot/handle-chat-request/",
      {
        model_id: selectedChatModelId.value,
        query: text,
      },
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    );
    console.log(selectedChatModelId.value)
    console.log("Response from server:", respone);
    addMessage("system", respone.data.response);
  }
};

watch(selectedChatModelId, (newModelId) => {
  console.log("Chat model changed to:", newModelId);
  // Optionally, you could clear the chat or add a system message indicating the model changed.
  // For now, it just logs the change.
});

onMounted(async () => {
  addMessage("system", "Hello! How can I help you today?");
  const model = await axios.get(
    "https://welcome-bass-thankful.ngrok-free.app/models/?fetch_full=false",
    {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    }
  );
  availableChatModels.value = model.data;
  selectedChatModelId.value = availableChatModels.value[0].model_id;
});
</script>

<style scoped>
.chat-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chat-model-dropdown {
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  background-color: #ffffff;
  color: #1f2937;
  cursor: pointer;
  min-width: 200px;
  height: auto;
  line-height: 1.4;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20fill%3D%22%236B7280%22%3E%3Cpath%20d%3D%22M5.293%207.293a1%201%200%20011.414%200L10%2010.586l3.293-3.293a1%201%200%20111.414%201.414l-4%204a1%201%200%2001-1.414%200l-4-4a1%201%200%20010-1.414z%22%2F%3E%3C%2Fsvg%3E");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 1.25em 1.25em;
  padding-right: 2.5rem;
}

.chat-page-container {
  display: flex;
  flex-direction: column;
  /* Assuming this component might be placed in a container that defines its height.
     If not, you might need to specify a height or max-height here. */
}

.chat-messages-container {
  overflow-y: auto;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  background-color: #f9fafb;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 200px;
  /* Consider a flexible height, e.g., using flex-grow if the parent is a flex container,
     or a specific vh unit if it's meant to take a portion of the screen.
     For this example, we use a fixed height like the original for consistency. */
  height: calc(50vh - 40px); /* Adjust as needed for your Vue app layout */
}

.chat-message {
  display: flex;
  max-width: 75%;
  word-break: break-word;
}

.chat-bubble {
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.95rem;
  line-height: 1.4;
}

.user-message {
  align-self: flex-end;
  margin-left: auto;
}

.user-message .chat-bubble {
  background-color: #dcfce7;
  color: #14532d;
  border-bottom-right-radius: 0.25rem;
}

.system-message {
  align-self: flex-start;
  margin-right: auto;
}

.system-message .chat-bubble {
  background-color: #f3f4f6;
  color: #374151;
  border-bottom-left-radius: 0.25rem;
}

.chat-input-area {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding-top: 0.5rem;
}

.chat-input {
  flex-grow: 1;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  background-color: #ffffff;
  color: #1f2937;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.chat-input::placeholder {
  color: #166534;
  opacity: 0.7;
}
.chat-input::-moz-placeholder {
  color: #166534;
  opacity: 0.7;
}
.chat-input:-ms-input-placeholder {
  color: #166534;
  opacity: 0.7;
}
.chat-input::-webkit-input-placeholder {
  color: #166534;
  opacity: 0.7;
}

.chat-input:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}

.chat-send-button {
  background-color: #166534;
  color: white;
  padding: 0.625rem 1rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chat-send-button:hover {
  background-color: #15803d;
}

.chat-send-button:focus {
  outline: 2px solid #4ade80;
  outline-offset: 2px;
}

.chat-send-button .send-icon-svg {
  width: 1.125rem;
  height: 1.125rem;
  fill: currentColor;
}

/* Screen-reader only utility class (if not globally available in your project) */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>
