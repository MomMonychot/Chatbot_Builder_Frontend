<template>
  <section class="sso-redirect-page" aria-live="polite" aria-busy="true">
    <p v-if="!errorMessage" class="sso-redirect-status">
      {{ t("auth.ssoRedirecting") }}
    </p>

    <div v-else class="sso-redirect-card" aria-busy="false">
      <p class="sso-redirect-error">{{ errorMessage }}</p>
      <button
        type="button"
        class="sso-redirect-button"
        :disabled="submitting"
        @click="handleLogin"
      >
        {{ submitting ? t("common.loading") : t("auth.continueWithSso") }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeMount, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";

import { getApiErrorMessage } from "@/composables/apiError";
import { useAuthFsassoStore } from "@/auth/fsasso/store";

const route = useRoute();
const { t } = useI18n();
const authStore = useAuthFsassoStore();

const submitting = ref(false);
const rawErrorMessage = ref("");

const errorMessage = computed(() => rawErrorMessage.value.trim());

const resolveRedirectTarget = () => {
  const rawRedirect = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  const normalized = String(rawRedirect || "").trim();
  return normalized.startsWith("/") ? normalized : "/train-model";
};

const handleLogin = async () => {
  if (submitting.value) {
    return;
  }

  rawErrorMessage.value = "";
  submitting.value = true;

  try {
    await authStore.beginSsoLogin(resolveRedirectTarget());
  } catch (error) {
    rawErrorMessage.value = getApiErrorMessage(
      error,
      t("auth.errors.configMissing"),
    );
    submitting.value = false;
  }
};

onBeforeMount(() => {
  void handleLogin();
});
</script>

<style scoped>
.sso-redirect-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #ffffff;
}

.sso-redirect-status {
  margin: 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
}

.sso-redirect-card {
  width: min(420px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
}

.sso-redirect-error {
  margin: 0;
  color: #b91c1c;
  text-align: center;
  line-height: 1.5;
}

.sso-redirect-button {
  border: none;
  border-radius: 999px;
  padding: 12px 20px;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #1d4ed8;
  cursor: pointer;
}

.sso-redirect-button:disabled {
  cursor: wait;
  opacity: 0.72;
}
</style>
