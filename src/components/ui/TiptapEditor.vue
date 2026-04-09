<template>
  <div class="tiptap-editor-wrapper" :class="{ 'is-focused': isFocused }">
    <div v-if="editor" class="tiptap-toolbar">
      <!-- Inline formatting -->
      <button
        type="button"
        @click="editor.chain().focus().toggleBold().run()"
        :class="{ 'is-active': editor.isActive('bold') }"
        aria-label="Bold"
        title="Bold"
      >
        <i class="mdi mdi-format-bold"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleItalic().run()"
        :class="{ 'is-active': editor.isActive('italic') }"
        aria-label="Italic"
        title="Italic"
      >
        <i class="mdi mdi-format-italic"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleUnderline().run()"
        :class="{ 'is-active': editor.isActive('underline') }"
        aria-label="Underline"
        title="Underline"
      >
        <i class="mdi mdi-format-underline"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleStrike().run()"
        :class="{ 'is-active': editor.isActive('strike') }"
        aria-label="Strikethrough"
        title="Strikethrough"
      >
        <i class="mdi mdi-format-strikethrough-variant"></i>
      </button>

      <div class="toolbar-divider"></div>

      <!-- Headings Dropdown -->
      <div
        class="custom-dropdown"
        :class="{ 'is-open': isHeadingMenuOpen }"
        @click.stop="toggleHeadingMenu"
      >
        <button
          type="button"
          class="dropdown-trigger"
          aria-haspopup="true"
          :aria-expanded="isHeadingMenuOpen"
          aria-label="Text Formatting"
        >
          <span>{{ headingLabel }}</span>
          <i class="mdi mdi-chevron-down"></i>
        </button>

        <div v-if="isHeadingMenuOpen" class="dropdown-menu">
          <button
            type="button"
            class="dropdown-item p-text"
            @click.stop="applyHeading('paragraph')"
            :class="{ 'is-active': currentHeadingLevel === 'paragraph' }"
          >
            Paragraph
          </button>
          <button
            type="button"
            class="dropdown-item h1-text"
            @click.stop="applyHeading('1')"
            :class="{ 'is-active': currentHeadingLevel === '1' }"
          >
            Heading 1
          </button>
          <button
            type="button"
            class="dropdown-item h2-text"
            @click.stop="applyHeading('2')"
            :class="{ 'is-active': currentHeadingLevel === '2' }"
          >
            Heading 2
          </button>
          <button
            type="button"
            class="dropdown-item h3-text"
            @click.stop="applyHeading('3')"
            :class="{ 'is-active': currentHeadingLevel === '3' }"
          >
            Heading 3
          </button>
        </div>
      </div>

      <div class="toolbar-divider"></div>

      <!-- Lists -->
      <button
        type="button"
        @click="editor.chain().focus().toggleBulletList().run()"
        :class="{ 'is-active': editor.isActive('bulletList') }"
        aria-label="Bullet List"
        title="Bullet List"
      >
        <i class="mdi mdi-format-list-bulleted"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleOrderedList().run()"
        :class="{ 'is-active': editor.isActive('orderedList') }"
        aria-label="Numbered List"
        title="Numbered List"
      >
        <i class="mdi mdi-format-list-numbered"></i>
      </button>

      <div class="toolbar-divider"></div>

      <!-- Alignment -->
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('left').run()"
        :class="{ 'is-active': editor.isActive({ textAlign: 'left' }) }"
        aria-label="Align Left"
        title="Align Left"
      >
        <i class="mdi mdi-format-align-left"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('center').run()"
        :class="{ 'is-active': editor.isActive({ textAlign: 'center' }) }"
        aria-label="Align Center"
        title="Align Center"
      >
        <i class="mdi mdi-format-align-center"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('right').run()"
        :class="{ 'is-active': editor.isActive({ textAlign: 'right' }) }"
        aria-label="Align Right"
        title="Align Right"
      >
        <i class="mdi mdi-format-align-right"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('justify').run()"
        :class="{ 'is-active': editor.isActive({ textAlign: 'justify' }) }"
        aria-label="Align Justify"
        title="Align Justify"
      >
        <i class="mdi mdi-format-align-justify"></i>
      </button>

      <div class="toolbar-divider"></div>

      <!-- Links -->
      <button
        type="button"
        @click="setLink"
        :class="{ 'is-active': editor.isActive('link') }"
        aria-label="Insert Link"
        title="Insert Link"
      >
        <i class="mdi mdi-link"></i>
      </button>
      <button
        type="button"
        @click="editor.chain().focus().unsetAllMarks().clearNodes().run()"
        aria-label="Clear Formatting"
        title="Clear Formatting"
      >
        <i class="mdi mdi-format-clear"></i>
      </button>
    </div>

    <editor-content :editor="editor" class="tiptap-content" />
  </div>
</template>

<script setup>
import { useEditor, EditorContent } from "@tiptap/vue-3";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import { watch, onBeforeUnmount, ref, computed, onMounted } from "vue";
import { useAppDialog } from "../../composables/useAppDialog";

// custom extension so that when user press backspace at the first of list item,
// it will delete the item from list
const LiftListOnBackspace = Extension.create({
  name: "liftListOnBackspace",
  priority: 1000,
  addKeyboardShortcuts() {
    return {
      Backspace: () => {
        const { state, commands } = this.editor;
        const { selection } = state;
        const { $from, empty } = selection;

        if (!empty || $from.parentOffset !== 0) {
          return false;
        }

        const depth = $from.depth;
        let listItemDepth = 0;
        for (let i = depth; i > 0; i--) {
          if ($from.node(i).type.name === "listItem") {
            listItemDepth = i;
            break;
          }
        }

        if (listItemDepth > 0) {
          let isFirstChild = true;
          for (let i = listItemDepth; i < depth; i++) {
            if ($from.index(i) > 0) {
              isFirstChild = false;
              break;
            }
          }

          if (isFirstChild) {
            return commands.liftListItem("listItem");
          }
        }

        return false;
      },
    };
  },
});

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

const { promptDialog } = useAppDialog();

const isFocused = ref(false);
const isHeadingMenuOpen = ref(false);

const toggleHeadingMenu = () => {
  isHeadingMenuOpen.value = !isHeadingMenuOpen.value;
};

const closeHeadingMenu = () => {
  isHeadingMenuOpen.value = false;
};

const closeHeadingMenuCheck = (e) => {
  if (!e.target.closest(".custom-dropdown")) {
    closeHeadingMenu();
  }
};

onMounted(() => {
  document.addEventListener("click", closeHeadingMenuCheck);
});

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit.configure({
      link: false,
      underline: false,
    }),
    Underline,
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    Link.configure({
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
    }),
    Placeholder.configure({
      placeholder: props.placeholder,
    }),
    LiftListOnBackspace,
  ],
  onUpdate: ({ editor }) => {
    emit("update:modelValue", editor.getHTML());
  },
  onFocus: () => {
    isFocused.value = true;
  },
  onBlur: () => {
    isFocused.value = false;
  },
});

watch(
  () => props.modelValue,
  (value) => {
    if (editor.value && editor.value.getHTML() !== value) {
      editor.value.commands.setContent(value, false);
    }
  },
);

onBeforeUnmount(() => {
  document.removeEventListener("click", closeHeadingMenuCheck);
  if (editor.value) {
    editor.value.destroy();
  }
});

const currentHeadingLevel = computed(() => {
  if (!editor.value) return "paragraph";
  if (editor.value.isActive("heading", { level: 1 })) return "1";
  if (editor.value.isActive("heading", { level: 2 })) return "2";
  if (editor.value.isActive("heading", { level: 3 })) return "3";
  return "paragraph";
});

const headingLabel = computed(() => {
  const val = currentHeadingLevel.value;
  if (val === "1") return "Heading 1";
  if (val === "2") return "Heading 2";
  if (val === "3") return "Heading 3";
  return "Paragraph";
});

// custom function for applying heading on text
// instead of apply text on to all the text, it will apply on the selected text
const applyHeading = (value) => {
  if (!editor.value) return;

  const { state } = editor.value;
  const { selection } = state;
  const { $from, $to } = selection;

  const isPartialSelection =
    $from.sameParent($to) &&
    $from.parent.isTextblock &&
    !selection.empty &&
    ($from.parentOffset > 0 || $to.parentOffset < $from.parent.content.size);

  if (value === "paragraph") {
    if (isPartialSelection) {
      const contentJSON = selection.content().content.toJSON();
      editor.value
        .chain()
        .focus()
        .deleteSelection()
        .insertContent({
          type: "paragraph",
          content: contentJSON,
        })
        .run();
    } else {
      editor.value.chain().focus().setParagraph().run();
    }
  } else {
    const level = parseInt(value, 10);
    if (isPartialSelection) {
      const contentJSON = selection.content().content.toJSON();
      editor.value
        .chain()
        .focus()
        .deleteSelection()
        .insertContent({
          type: "heading",
          attrs: { level },
          content: contentJSON,
        })
        .run();
    } else {
      editor.value.chain().focus().toggleHeading({ level }).run();
    }
  }
  isHeadingMenuOpen.value = false;
};

const setLink = async () => {
  const previousUrl = editor.value.getAttributes("link").href || "";
  const url = await promptDialog("Enter the link URL:", {
    title: "Insert Link",
    input: "url",
    inputValue: previousUrl,
    inputPlaceholder: "https://",
    confirmText: "Save",
    variant: "info",
  });

  // cancelled
  if (url === null) {
    return;
  }

  // empty
  if (url === "") {
    editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }

  // update link
  editor.value
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({ href: url })
    .run();
};
</script>

<style scoped>
.tiptap-editor-wrapper {
  margin-top: 10px;
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background-color: #ffffff;
  overflow: hidden;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.tiptap-editor-wrapper.is-focused {
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}

.tiptap-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.tiptap-toolbar button:not(.dropdown-trigger):not(.dropdown-item) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #4b5563;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.15s ease;
}

.tiptap-toolbar button:hover:not(:disabled) {
  background-color: #e5e7eb;
  color: #111827;
}

.tiptap-toolbar button.is-active {
  background-color: #d1fae5;
  color: #065f46;
}

.tiptap-toolbar button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.custom-dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  height: 28px;
  min-width: 110px;
  padding: 0 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.dropdown-trigger:hover,
.custom-dropdown.is-open .dropdown-trigger {
  background-color: #e5e7eb;
  color: #111827;
}

.dropdown-trigger i {
  font-size: 18px;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 50;
  min-width: 155px;
  margin-top: 4px;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 4px;
}

.dropdown-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 6px 12px;
  border: none;
  background: transparent;
  color: #1f2937;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.15s ease;
}

.dropdown-item:hover {
  background-color: #f3f4f6;
}

.dropdown-item.is-active {
  background-color: #d1fae5;
  color: #065f46;
}

.h1-text {
  font-size: 1.5em;
  font-weight: 700;
}

.h2-text {
  font-size: 1.25em;
  font-weight: 700;
}

.h3-text {
  font-size: 1.1em;
  font-weight: 700;
}

.p-text {
  font-size: 1em;
  font-weight: 400;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background-color: #d1d5db;
  margin: 0 4px;
}

.tiptap-content {
  padding: 0;
}

:deep(.tiptap) {
  width: 100%;
  padding: 0.625rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  box-sizing: border-box;
  color: #1f2937;
  font-family: inherit;
  min-height: 100px;
  outline: none;
}

:deep(.tiptap p.is-editor-empty:first-child::before) {
  color: #9ca3af;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

:deep(.tiptap p) {
  margin: 0 0 0.5em 0;
}

:deep(.tiptap h1),
:deep(.tiptap h2),
:deep(.tiptap h3) {
  margin-top: 0.5em;
  margin-bottom: 0.5em;
}

:deep(.tiptap ul),
:deep(.tiptap ol) {
  padding: 0 1rem;
  margin: 0.5em 0 0.5em 1.2em;
}

:deep(.tiptap a) {
  color: #2563eb;
  text-decoration: underline;
  cursor: pointer;
}

:deep(.tiptap > *:last-child) {
  margin-bottom: 0;
}
</style>
