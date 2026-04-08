<!-- File: src/components/AppShell.vue | Purpose: AppShell reusable UI component. -->
<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">
          <span class="header-title-full"
            >Fintech Center of the Secretariat General of FSA</span
          >
          <span class="header-title-short">FinTech Center of FSA</span>
        </p>
        <div class="header-actions-group">
          <button
            type="button"
            class="header-login-btn clean-login-btn"
            aria-label="Log in"
          >
            <AppIcon name="profile" size="sm" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            class="mobile-login-icon-btn clean-login-icon-btn"
            aria-label="Log in"
          >
            <AppIcon name="profile" size="md" />
          </button>
        </div>
      </div>
    </header>

    <div class="fsa-layout">
      <AppSidebar :show-login="false" />
      <slot />
    </div>
  </section>
</template>

<script setup>
/**
 * Purpose: Provide shared application shell (header + sidebar + content slot).
 * Used by: Main feature pages (Chat, Dataset, DataList, Dataform, Training, Model).
 * Created for: Avoid duplicating shell layout code in each page.
 */
import AppSidebar from "./AppSidebar.vue";
import AppIcon from "./ui/AppIcon.vue";
</script>

<style scoped>
.fsa-shell {
  --bg-green: var(--shell-bg-start);
  --bg-green-dark: var(--shell-bg-end);
  --panel: #ffffff;
  --white: #f6fff9;
  --accent: #0b995a;
  --accent-soft: #57b774;
  --black: #121212;
  height: 100vh;
  background: linear-gradient(100deg, var(--bg-green), var(--bg-green-dark));
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shell-page-header {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  gap: 0;
  margin-bottom: 10px;
}

.header-brand {
  display: flex;
  width: 70px;
  align-items: center;
  justify-content: flex-start;
  padding: 0 10px 0;
}

.sidebar-logo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-left: 0;
  min-width: 0;
  position: relative;
  z-index: 20;
}

.header-actions-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}

.header-login-btn {
  min-height: 38px;
  padding: 0 1.05rem;
  border: 1px solid #ffffff;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  flex: 0 0 auto;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.header-login-btn :deep(.app-icon) {
  font-size: 1.05rem;
}

.header-login-btn:hover {
  background: rgba(0, 0, 0, 0.24);
  border-color: #f0fdf4;
}

.mobile-login-icon-btn {
  display: none !important;
  width: 38px;
  height: 38px;
  border: 1px solid #ffffff;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
}

.mobile-login-icon-btn :deep(.app-icon) {
  font-size: 1.1rem;
  line-height: 1;
}

.clean-login-btn span {
  line-height: 1;
}

.clean-login-icon-btn {
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
}

.clean-login-icon-btn:hover {
  background: rgba(0, 0, 0, 0.24);
}

.header-title {
  margin: 0;
  color: #d2a64f;
  font-size: clamp(1rem, 2vw, 1.35rem);
  font-weight: 700;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.header-title-short {
  display: none;
}

.fsa-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
}

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .header-brand {
    width: auto;
    justify-content: center;
    padding: 0 6px 0 0;
  }

  .top-controls {
    min-width: 0;
    overflow: visible;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    align-content: start;
  }

  .header-login-btn {
    display: inline-flex;
    min-height: 36px;
    padding: 0 0.95rem;
    font-size: 0.92rem;
    gap: 0.38rem;
  }
}

@media (max-width: 768px) {
  .fsa-shell {
    padding: 8px;
    gap: 0;
  }

  .shell-page-header {
    grid-template-columns: 52px minmax(0, 1fr);
    margin-bottom: 4px;
    gap: 8px;
    align-items: center;
  }

  .header-brand {
    width: 52px;
    justify-content: flex-start;
    padding: 0;
  }

  .sidebar-logo {
    width: 42px;
    height: 42px;
  }

  .top-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    width: 100%;
    overflow: visible;
  }

  .header-title {
    max-width: calc(100% - 112px);
    font-size: 1.01rem;
    flex: 1 1 auto;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    order: 0;
  }

  .header-title-full {
    display: none;
  }

  .header-title-short {
    display: inline;
  }

  .header-login-btn {
    min-height: 36px;
    padding: 0 0.85rem;
    font-size: 0.92rem;
    gap: 0.38rem;
  }
}

@media (max-width: 560px) {
  .header-login-btn {
    display: inline-flex;
    min-height: 34px;
    padding: 0 0.72rem;
    font-size: 0.88rem;
    gap: 0.34rem;
  }

  .header-title {
    max-width: calc(100% - 102px);
  }

  .header-login-btn :deep(.app-icon) {
    font-size: 0.95rem;
  }
}
</style>
