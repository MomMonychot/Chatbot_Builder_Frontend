<!-- File: src/components/ui/AppPageTitle.vue | Purpose: Shared page-title + info block. -->
<template>
  <component :is="rootTag" :class="rootClass">
    <component
      v-if="showHeadingElement"
      :is="headingTag"
      :class="headingClass"
    >
      <template v-if="wrapTitleTextInSpan">
        <span class="page-title-text" :title="resolvedTitleTooltip">{{
          title
        }}</span>
      </template>
      <template v-else>
        {{ title }}
      </template>
    </component>

    <template v-else>
      <span v-if="wrapTitleTextInSpan" class="page-title-text" :title="resolvedTitleTooltip">{{
        title
      }}</span>
      <template v-else>{{ title }}</template>
    </template>

    <PageTitleInfo
      v-if="showInfo"
      :aria-label="resolvedInfoAriaLabel"
      :title="resolvedInfoTitle"
      :lines="infoLines"
    />

    <slot />
  </component>
</template>

<script setup>
/**
 * Purpose: Standardize page title rendering with PageTitleInfo across views.
 * Used by: Chat, Dataset, DataList, Dataform, Model, Training.
 * Created for: Keep title and inline info style structure consistent and reusable.
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import PageTitleInfo from "./PageTitleInfo.vue";

const { t } = useI18n();

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  rootTag: {
    type: String,
    default: "div",
  },
  rootClass: {
    type: [String, Array, Object],
    default: "page-title-with-info",
  },
  showHeadingElement: {
    type: Boolean,
    default: true,
  },
  headingTag: {
    type: String,
    default: "h1",
  },
  headingClass: {
    type: [String, Array, Object],
    default: "",
  },
  wrapTitleTextInSpan: {
    type: Boolean,
    default: false,
  },
  titleTooltip: {
    type: String,
    default: "",
  },
  showInfo: {
    type: Boolean,
    default: false,
  },
  infoAriaLabel: {
    type: String,
    default: "",
  },
  infoTitle: {
    type: String,
    default: "",
  },
  infoLines: {
    type: Array,
    default: () => [],
  },
});

const resolvedInfoTitle = computed(() => props.infoTitle || props.title);
const resolvedTitleTooltip = computed(() => props.titleTooltip || props.title);
const resolvedInfoAriaLabel = computed(
  () => props.infoAriaLabel || t("page.information"),
);
</script>
