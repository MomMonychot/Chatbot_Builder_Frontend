<template>
  <div
    class="mt-2.5 w-full overflow-visible rounded-md border border-slate-300 bg-white transition-[border-color,box-shadow] duration-150"
    :class="{
      'border-green-800 shadow-[0_0_0_2px_rgba(22,101,52,0.2)]': isFocused,
    }"
  >
    <div
      v-if="editor"
      class="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5"
    >
      <!-- Inline formatting -->
      <button
        type="button"
        @click="editor.chain().focus().toggleBold().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('bold') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.bold')"
        :title="t('editor.bold')"
      >
        <AppIcon name="bold" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleItalic().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('italic') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.italic')"
        :title="t('editor.italic')"
      >
        <AppIcon name="italic" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleUnderline().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('underline') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.underline')"
        :title="t('editor.underline')"
      >
        <AppIcon name="underline" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleStrike().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('strike') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.strikethrough')"
        :title="t('editor.strikethrough')"
      >
        <AppIcon name="strikethrough" />
      </button>

      <div class="mx-1 h-5 w-px bg-slate-300"></div>

      <!-- Headings Dropdown -->
      <div
        class="custom-dropdown relative inline-block"
        @click.stop="toggleHeadingMenu"
      >
        <button
          type="button"
          class="inline-flex h-7 min-w-[110px] items-center justify-between gap-1.5 rounded border-none bg-transparent px-2 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-200 hover:text-slate-900"
          :class="{ 'bg-slate-200 text-slate-900': isHeadingMenuOpen }"
          aria-haspopup="true"
          :aria-expanded="isHeadingMenuOpen"
          aria-label="Text formatting"
        >
          <span>{{ headingLabel }}</span>
          <AppIcon name="chevron-down" />
        </button>

        <div
          v-if="isHeadingMenuOpen"
          class="absolute left-0 top-full z-50 mt-1 min-w-[155px] rounded-md border border-slate-300 bg-white p-1 shadow-md"
        >
          <button
            type="button"
            class="block w-full rounded px-3 py-1.5 text-left text-base font-normal text-slate-800 transition-colors duration-150 hover:bg-slate-100"
            @click.stop="applyHeading('paragraph')"
            :class="{
              'bg-emerald-100 text-emerald-800':
                currentHeadingLevel === 'paragraph',
            }"
          >
            {{ EDITOR_HEADING_LABELS.paragraph }}
          </button>
          <button
            type="button"
            class="block w-full rounded px-3 py-1.5 text-left text-2xl font-bold text-slate-800 transition-colors duration-150 hover:bg-slate-100"
            @click.stop="applyHeading('1')"
            :class="{
              'bg-emerald-100 text-emerald-800': currentHeadingLevel === '1',
            }"
          >
            {{ EDITOR_HEADING_LABELS.h1 }}
          </button>
          <button
            type="button"
            class="block w-full rounded px-3 py-1.5 text-left text-xl font-bold text-slate-800 transition-colors duration-150 hover:bg-slate-100"
            @click.stop="applyHeading('2')"
            :class="{
              'bg-emerald-100 text-emerald-800': currentHeadingLevel === '2',
            }"
          >
            {{ EDITOR_HEADING_LABELS.h2 }}
          </button>
          <button
            type="button"
            class="block w-full rounded px-3 py-1.5 text-left text-[1.1em] font-bold text-slate-800 transition-colors duration-150 hover:bg-slate-100"
            @click.stop="applyHeading('3')"
            :class="{
              'bg-emerald-100 text-emerald-800': currentHeadingLevel === '3',
            }"
          >
            {{ EDITOR_HEADING_LABELS.h3 }}
          </button>
        </div>
      </div>

      <div class="mx-1 h-5 w-px bg-slate-300"></div>

      <!-- Lists -->
      <button
        type="button"
        @click="editor.chain().focus().toggleBulletList().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('bulletList') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.bulletList')"
        :title="t('editor.bulletList')"
      >
        <AppIcon name="list" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().toggleOrderedList().run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('orderedList') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.numberedList')"
        :title="t('editor.numberedList')"
      >
        <AppIcon name="list-ordered" />
      </button>

      <div class="mx-1 h-5 w-px bg-slate-300"></div>

      <!-- Alignment -->
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('left').run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive({ textAlign: 'left' })
            ? toolbarIconButtonActiveClass
            : '',
        ]"
        :aria-label="t('editor.alignLeft')"
        :title="t('editor.alignLeft')"
      >
        <AppIcon name="align-left" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('center').run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive({ textAlign: 'center' })
            ? toolbarIconButtonActiveClass
            : '',
        ]"
        :aria-label="t('editor.alignCenter')"
        :title="t('editor.alignCenter')"
      >
        <AppIcon name="align-center" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('right').run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive({ textAlign: 'right' })
            ? toolbarIconButtonActiveClass
            : '',
        ]"
        :aria-label="t('editor.alignRight')"
        :title="t('editor.alignRight')"
      >
        <AppIcon name="align-right" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().setTextAlign('justify').run()"
        :class="[
          toolbarIconButtonClass,
          editor.isActive({ textAlign: 'justify' })
            ? toolbarIconButtonActiveClass
            : '',
        ]"
        :aria-label="t('editor.alignJustify')"
        :title="t('editor.alignJustify')"
      >
        <AppIcon name="align-justify" />
      </button>

      <div class="mx-1 h-5 w-px bg-slate-300"></div>

      <!-- Links -->
      <button
        type="button"
        @click="setLink"
        :class="[
          toolbarIconButtonClass,
          editor.isActive('link') ? toolbarIconButtonActiveClass : '',
        ]"
        :aria-label="t('editor.insertLink')"
        :title="t('editor.insertLink')"
      >
        <AppIcon name="link" />
      </button>
      <button
        type="button"
        @click="editor.chain().focus().unsetAllMarks().clearNodes().run()"
        :class="toolbarIconButtonClass"
        :aria-label="t('editor.clearFormatting')"
        :title="t('editor.clearFormatting')"
      >
        <AppIcon name="eraser" />
      </button>
    </div>

    <editor-content
      :editor="editor"
      class="p-0 [&_.tiptap]:box-border [&_.tiptap]:min-h-[100px] [&_.tiptap]:w-full [&_.tiptap]:px-3 [&_.tiptap]:py-2.5 [&_.tiptap]:font-inherit [&_.tiptap]:text-base [&_.tiptap]:leading-6 [&_.tiptap]:text-slate-800 [&_.tiptap]:outline-none [&_.tiptap_a]:cursor-pointer [&_.tiptap_a]:text-blue-600 [&_.tiptap_a]:underline [&_.tiptap_h1]:my-2 [&_.tiptap_h2]:my-2 [&_.tiptap_h3]:my-2 [&_.tiptap_ol]:my-2 [&_.tiptap_ol]:ml-[1.2em] [&_.tiptap_ol]:px-4 [&_.tiptap_p]:mb-2 [&_.tiptap_p]:mt-0 [&_.tiptap_ul]:my-2 [&_.tiptap_ul]:ml-[1.2em] [&_.tiptap_ul]:px-4 [&_.tiptap_p.is-editor-empty:first-child::before]:pointer-events-none [&_.tiptap_p.is-editor-empty:first-child::before]:float-left [&_.tiptap_p.is-editor-empty:first-child::before]:h-0 [&_.tiptap_p.is-editor-empty:first-child::before]:text-slate-400 [&_.tiptap_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]"
    />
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
import { useI18n } from "vue-i18n";
import { useAppDialog } from "../../composables/useAppDialog";
import AppIcon from "./AppIcon.vue";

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
      },
    };
  },
});

const EnterKeyHandler = Extension.create({
  name: "enterKeyHandler",
  addKeyboardShortcuts() {
    return {
      Enter: () => {
        emit("enter-pressed");
        return true;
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

const emit = defineEmits(["update:modelValue", "enter-pressed"]);

const { t } = useI18n();
const { promptDialog } = useAppDialog();

const isFocused = ref(false);
const isHeadingMenuOpen = ref(false);
const toolbarIconButtonClass =
  "inline-flex h-7 w-7 items-center justify-center rounded border-none bg-transparent text-base text-slate-600 transition-all duration-150 ease-in-out hover:bg-slate-200 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50";
const toolbarIconButtonActiveClass = "bg-emerald-100 text-emerald-800";
const EDITOR_HEADING_LABELS = Object.freeze({
  paragraph: "Paragraph",
  h1: "Heading 1",
  h2: "Heading 2",
  h3: "Heading 3",
});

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
    EnterKeyHandler,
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
  if (val === "1") return EDITOR_HEADING_LABELS.h1;
  if (val === "2") return EDITOR_HEADING_LABELS.h2;
  if (val === "3") return EDITOR_HEADING_LABELS.h3;
  return EDITOR_HEADING_LABELS.paragraph;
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
  const url = await promptDialog(t("editor.enterLinkUrl"), {
    title: t("editor.insertLink"),
    input: "url",
    inputValue: previousUrl,
    inputPlaceholder: "https://",
    confirmText: t("common.save"),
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
