<!-- File: src/components/ui/RequiredMark.vue | Purpose: RequiredMark reusable UI component. -->
<template>
  <!-- Purpose: Render required-field indicator (*) with consistent styling.; Used by: Form labels across feature pages.; Created for: Avoid repeating inline required marker styles. -->
  <span class="required-mark" aria-hidden="true">*</span>
</template>

<style scoped>
.required-mark {
  color: #dc2626;
}
</style>
