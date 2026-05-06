<!-- File: src/components/AppShell.vue | Purpose: AppShell reusable UI component. -->
<template>
  <section
    class="box-border flex h-screen flex-col overflow-hidden bg-[linear-gradient(150deg,var(--shell-bg-start),var(--shell-bg-end))] max-[768px]:p-2"
  >
    <div
      class="grid min-h-0 flex-1 bg-white max-[768px]:grid-cols-1 max-[768px]:grid-rows-[auto_minmax(0,1fr)] max-[768px]:content-start"
      :class="shellGridClass"
    >
      <AppSidebar
        :show-login="true"
        :is-authenticated="authStore.isAuthenticated"
        :login-label="sidebarAuthLabel"
        :user-name="sidebarUserName"
        :user-email="sidebarUserEmail"
        :user-photo-url="sidebarUserPhotoUrl"
        @login="handleSidebarAuthAction"
      />
      <div class="relative z-0 h-full min-h-0 min-w-0 overflow-hidden bg-white">
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * Purpose: Provide shared application shell (header + sidebar + content slot).
 * Used by: Main feature pages (Chat, Dataset, DataList, Dataform, Training, Model).
 * Created for: Avoid duplicating shell layout code in each page.
 */
import { computed, watchEffect } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import AppSidebar from "./AppSidebar.vue";
import { useLanguageStore } from "@/stores/language";
import { useNavStore } from "@/stores/navigation";
import { useAuthStore } from "@/stores/auth";

const languageStore = useLanguageStore();
const navStore = useNavStore();
const authStore = useAuthStore();
const router = useRouter();
const { t } = useI18n();

const shellGridClass = computed(() =>
  navStore.sidebarCollapsed
    ? "grid-cols-[72px_minmax(0,1fr)]"
    : "grid-cols-[252px_minmax(0,1fr)]",
);

const sidebarAuthLabel = computed(() =>
  authStore.isAuthenticated ? t("common.logOut") : t("common.logIn"),
);

const sidebarUserEmail = computed(() =>
  String(
    authStore.backendUser?.email ||
    authStore.firebaseUser?.email ||
    "",
  ).trim(),
);

const upgradeAvatarUrl = (value) => {
  const rawValue = String(value || "").trim();
  if (!rawValue) {
    return "";
  }

  try {
    const url = new URL(rawValue);
    const hostname = url.hostname.toLowerCase();
    const isGoogleAvatar =
      hostname.includes("googleusercontent.com") ||
      hostname.includes("ggpht.com");

    if (!isGoogleAvatar) {
      return rawValue;
    }

    if (url.searchParams.has("sz")) {
      url.searchParams.set("sz", "512");
      return url.toString();
    }

    return rawValue.replace(/=s\d+(-c)?$/, "=s512-c");
  } catch {
    return rawValue.replace(/=s\d+(-c)?$/, "=s512-c");
  }
};

const sidebarUserPhotoUrl = computed(() => {
  if (authStore.backendUser) {
    return upgradeAvatarUrl(authStore.backendUser.photo_url);
  }
  return upgradeAvatarUrl(authStore.firebaseUser?.photoURL);
});

const stripParentheticalNickname = (value) =>
  String(value || "")
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const looksLikeEmail = (value) => /\S+@\S+\.\S+/.test(String(value || "").trim());

const formatNameFromEmail = (email) => {
  const localPart = String(email || "").trim().split("@")[0] || "";
  const tokens = localPart
    .split(/[._-]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return tokens
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
    .trim();
};

const sidebarUserName = computed(() => {
  const firebaseDisplayName = stripParentheticalNickname(authStore.firebaseUser?.displayName);
  if (firebaseDisplayName && !looksLikeEmail(firebaseDisplayName)) {
    return firebaseDisplayName;
  }

  const backendDisplayName = stripParentheticalNickname(authStore.backendUser?.display_name);
  if (backendDisplayName && !looksLikeEmail(backendDisplayName)) {
    return backendDisplayName;
  }

  const emailDerivedName = formatNameFromEmail(sidebarUserEmail.value);
  if (emailDerivedName) {
    return emailDerivedName;
  }

  return backendDisplayName || firebaseDisplayName || sidebarUserEmail.value;
});

const handleSidebarAuthAction = async () => {
  if (authStore.isAuthenticated) {
    await authStore.logout();
    await router.replace({ name: "login" });
    return;
  }
  await router.push({ name: "login" });
};

watchEffect(() => {
  document.documentElement.lang = languageStore.locale;
});
</script>
