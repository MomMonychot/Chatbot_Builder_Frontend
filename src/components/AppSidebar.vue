<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside
    ref="sidebarShellRef"
    class="sidebar-shell group/sidebar relative z-30 flex flex-col justify-between overflow-visible bg-transparent max-[768px]:min-w-0 max-[768px]:rounded-none max-[768px]:shadow-none max-[768px]:flex-row max-[768px]:items-center max-[768px]:justify-start max-[768px]:gap-2.5 max-[768px]:px-2 max-[768px]:pb-2.5"
    :aria-label="t('navigation.primary')"
    :data-collapsed="navStore.sidebarCollapsed ? 'true' : 'false'"
    @mousemove="handleSidebarPointerMove"
    @mouseleave="hideCollapseToggle"
    @wheel.passive="hideCollapseToggle"
  >
    <button
      type="button"
      class="sidebar-collapse-toggle max-[768px]:hidden"
      :class="isCollapseToggleVisible ? 'is-visible' : ''"
      :aria-label="navStore.sidebarCollapsed ? t('navigation.expandSidebar') : t('navigation.collapseSidebar')"
      :style="collapseToggleStyle"
      @click="handleCollapseToggleClick"
    >
      <AppIcon
        :name="navStore.sidebarCollapsed ? 'chevron-right' : 'chevron-left'"
        size="lg"
      />
    </button>

    <div
      ref="sidebarPanelRef"
      class="sidebar-panel flex w-full flex-col items-stretch gap-2.5 max-[768px]:min-w-0 max-[768px]:flex-1 max-[768px]:flex-row max-[768px]:items-center max-[768px]:gap-2.5 max-[768px]:overflow-x-hidden max-[768px]:overflow-y-hidden"
      :class="navStore.sidebarCollapsed ? 'px-[4px] pb-3' : 'px-3 pb-3'"
    >
      <div
        ref="sidebarBrandBlockRef"
        class="sidebar-brand-block flex w-full justify-center px-2 text-center max-[768px]:hidden"
      >
        <div
          class="sidebar-brand-content flex flex-col items-center gap-1"
          :class="sidebarBrandContentClass"
        >
          <img
            src="/logo.png"
            alt="FSA logo"
            class="object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.22)]"
            :class="navStore.sidebarCollapsed ? 'h-[46px] w-[46px]' : 'h-[92px] w-[92px]'"
          />
          <p
            v-if="!navStore.sidebarCollapsed"
            class="sidebar-brand-title m-0 w-full text-center font-extrabold text-[var(--brand-gold)]"
            :style="sidebarBrandTitleStyle"
            :title="t('app.brand.full')"
          >
            {{ t("app.brand.full") }}
          </p>
        </div>
      </div>
      <nav
        class="sidebar-nav mt-0 flex w-full flex-col items-stretch gap-1 p-0 max-[768px]:w-full max-[768px]:min-w-0 max-[768px]:flex-1 max-[768px]:flex-row max-[768px]:items-start max-[768px]:justify-between max-[768px]:gap-2 max-[768px]:flex-nowrap"
      >
        <div
          v-for="item in sidebarItems"
          :key="item.id"
          class="sidebar-nav-item-group"
        >
          <button
            type="button"
            class="sidebar-nav-button group/item relative flex w-full cursor-pointer flex-row items-center rounded-[10px] border-0 bg-transparent text-left transition-[background-color,color,box-shadow] duration-150 max-[768px]:h-auto max-[768px]:w-full max-[768px]:min-h-[58px] max-[768px]:flex-1 max-[768px]:basis-0 max-[768px]:shrink max-[768px]:flex-col max-[768px]:justify-center max-[768px]:gap-1 max-[768px]:px-1 max-[768px]:py-[7px] max-[768px]:text-center"
            :class="[
              currentSelectedItemId === item.id
                ? navStore.sidebarCollapsed
                  ? 'justify-center gap-0 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-0'
                  : 'justify-start gap-2.5 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-3 py-1.5 min-h-[44px]'
                : navStore.sidebarCollapsed
                  ? 'justify-center gap-0 text-white hover:bg-white/8 hover:text-white px-0'
                  : 'justify-start gap-2.5 text-white hover:bg-white/8 hover:text-white px-3 py-1.5 min-h-[44px]',
              navStore.sidebarCollapsed && currentSelectedItemId === item.id
                ? 'sidebar-nav-button--collapsed-active'
                : '',
              item.id === 'chat' && shouldShowChatHistoryShortcut
                ? 'sidebar-nav-button--section-open'
                : '',
              item.id === 'training' && shouldShowTrainingStatusShortcut
                ? 'sidebar-nav-button--section-open'
                : '',
            ]"
            :aria-expanded="
              item.id === 'chat' &&
              currentSelectedItemId === 'chat' &&
              !navStore.sidebarCollapsed
                ? String(isChatHistoryShortcutExpanded)
                : undefined
            "
            @pointerdown="suppressTooltip(`nav-${item.id}`)"
            @mouseenter="handleTooltipEnter(`nav-${item.id}`)"
            @mouseleave="handleTooltipLeave(`nav-${item.id}`)"
            @focus="handleTooltipEnter(`nav-${item.id}`)"
            @blur="handleTooltipBlur(`nav-${item.id}`)"
            @click="handleSelectItem(item.id, $event)"
          >
            <span class="shrink-0 [&_.app-icon]:text-[1.38rem]">
              <AppIcon :name="resolveIconName(item)" size="lg" />
            </span>
            <span v-if="!navStore.sidebarCollapsed" class="text-[1.02rem] font-semibold leading-none">
              {{ item.label }}
            </span>
            <span
              v-if="item.id === 'chat' && currentSelectedItemId === 'chat' && !navStore.sidebarCollapsed && !isGuest"
              class="sidebar-nav-group-chevron"
              aria-hidden="true"
            >
              <AppIcon
                :name="isChatHistoryShortcutExpanded ? 'chevron-up' : 'chevron-down'"
                size="sm"
              />
            </span>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip"
              :class="isTooltipVisible(`nav-${item.id}`) ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ item.label }}
            </span>
          </button>

          <div
            v-if="item.id === 'chat' && shouldShowChatHistoryShortcut"
            ref="sidebarHistoryWrapRef"
            class="sidebar-nav-children"
          >
            <div class="sidebar-history-toolbar">
              <button
                type="button"
                class="sidebar-nav-child-button"
                :class="{ 'is-active': isChatHistorySelected }"
                :aria-label="t('chat.openHistory')"
                @pointerdown="suppressTooltip('nav-chat-history')"
                @mouseenter="handleTooltipEnter('nav-chat-history')"
                @mouseleave="handleTooltipLeave('nav-chat-history')"
                @focus="handleTooltipEnter('nav-chat-history')"
                @blur="handleTooltipBlur('nav-chat-history')"
                @click="handleOpenChatHistory($event)"
              >
                <span class="sidebar-nav-child-icon" aria-hidden="true">
                  <AppIcon name="history" />
                </span>
                <span v-if="!navStore.sidebarCollapsed" class="sidebar-nav-child-label">
                  {{ t("chat.history") }}
                </span>
                <span
                  v-if="navStore.sidebarCollapsed"
                  class="sidebar-tooltip"
                  :class="isTooltipVisible('nav-chat-history') ? 'is-visible' : ''"
                  role="tooltip"
                >
                  {{ t("chat.history") }}
                </span>
              </button>

              <button
                v-if="isSidebarHistoryInlineVisible"
                type="button"
                class="sidebar-history-clear-button sidebar-history-clear-button--inline"
                :disabled="
                  isSidebarHistoryLoading ||
                  isSidebarHistoryActionInProgress ||
                  sidebarHistoryItems.length === 0
                "
                @click="clearSidebarHistory"
              >
                {{ t("chat.clearAllHistory") }}
              </button>
            </div>

            <section
              v-if="isSidebarHistoryInlineVisible"
              ref="sidebarHistoryPanelRef"
              class="sidebar-history-panel sidebar-history-panel--inline"
              :aria-label="t('chat.historyPanelTitle')"
            >
              <div class="sidebar-history-panel-divider" aria-hidden="true" />
              <div
                class="sidebar-history-panel-body"
                @scroll.passive="handleSidebarHistoryScroll"
                @click="handleSidebarHistoryBodyClick"
              >
                <p v-if="isSidebarHistoryLoading" class="sidebar-history-state-text">
                  {{ t("chat.loadingHistory") }}
                </p>
                <p v-else-if="sidebarHistoryLoadError" class="sidebar-history-state-text sidebar-history-state-text--error">
                  {{ sidebarHistoryLoadError }}
                </p>
                <p v-else-if="sidebarHistoryItems.length === 0" class="sidebar-history-state-text">
                  {{ t("chat.noHistoryYet") }}
                </p>
                <template v-else>
                  <HistoryItemCard
                    v-for="entry in sidebarHistoryItemsPreview"
                    :key="entry.id"
                    :entry="entry"
                    :is-editing="sidebarEditingHistoryId === String(entry.id)"
                    :is-menu-open="sidebarOpenHistoryActionMenuId === String(entry.id)"
                    :rename-draft="sidebarHistoryRenameDraft"
                    :is-action-in-progress="isSidebarHistoryActionInProgress"
                    :show-timestamp="false"
                    variant="sidebar-inline"
                    :menu-style="sidebarHistoryActionMenuStyle"
                    @select="continueSidebarHistoryConversation(entry)"
                    @toggle-menu="toggleSidebarHistoryItemMenu(String(entry.id), $event)"
                    @continue="continueSidebarHistoryConversation(entry)"
                    @rename="renameSidebarHistoryEntry(entry)"
                    @delete="deleteSidebarHistoryEntry(entry)"
                    @save-rename="saveSidebarHistoryRename(entry)"
                    @cancel-rename="cancelSidebarHistoryRename"
                    @update:rename-draft="sidebarHistoryRenameDraft = $event"
                  />
                  <p
                    v-if="sidebarHistoryOverflowCount > 0"
                    class="sidebar-history-state-text sidebar-history-more-text"
                  >
                    {{
                      t("chat.historyMore", {
                        count: sidebarHistoryOverflowCount,
                      })
                    }}
                  </p>
                </template>
              </div>
              <div
                class="sidebar-history-panel-divider sidebar-history-panel-divider--bottom"
                aria-hidden="true"
              />
            </section>

            <section
              v-if="isSidebarHistoryPopupVisible"
              ref="sidebarCollapsedHistoryPopupRef"
              class="sidebar-history-panel sidebar-history-panel--popup"
              :aria-label="t('chat.historyPanelTitle')"
            >
              <div class="sidebar-history-panel-header">
                <h3 class="sidebar-history-panel-title">
                  {{ t("chat.historyPanelTitle") }}
                </h3>
                <button
                  type="button"
                  class="sidebar-history-clear-button"
                  :disabled="
                    isSidebarHistoryLoading ||
                    isSidebarHistoryActionInProgress ||
                    sidebarHistoryItems.length === 0
                  "
                  @click="clearSidebarHistory"
                >
                  {{ t("chat.clearAllHistory") }}
                </button>
              </div>
              <div class="sidebar-history-panel-divider" aria-hidden="true" />
              <div
                class="sidebar-history-panel-body"
                @scroll.passive="handleSidebarHistoryScroll"
                @click="handleSidebarHistoryBodyClick"
              >
                <p v-if="isSidebarHistoryLoading" class="sidebar-history-state-text">
                  {{ t("chat.loadingHistory") }}
                </p>
                <p v-else-if="sidebarHistoryLoadError" class="sidebar-history-state-text sidebar-history-state-text--error">
                  {{ sidebarHistoryLoadError }}
                </p>
                <p v-else-if="sidebarHistoryItems.length === 0" class="sidebar-history-state-text">
                  {{ t("chat.noHistoryYet") }}
                </p>
                <template v-else>
                  <HistoryItemCard
                    v-for="entry in sidebarHistoryItemsPreview"
                    :key="entry.id"
                    :entry="entry"
                    :is-editing="sidebarEditingHistoryId === String(entry.id)"
                    :is-menu-open="sidebarOpenHistoryActionMenuId === String(entry.id)"
                    :rename-draft="sidebarHistoryRenameDraft"
                    :is-action-in-progress="isSidebarHistoryActionInProgress"
                    :show-timestamp="false"
                    variant="sidebar-popup"
                    :menu-style="sidebarHistoryActionMenuStyle"
                    @select="continueSidebarHistoryConversation(entry)"
                    @toggle-menu="toggleSidebarHistoryItemMenu(String(entry.id), $event)"
                    @continue="continueSidebarHistoryConversation(entry)"
                    @rename="renameSidebarHistoryEntry(entry)"
                    @delete="deleteSidebarHistoryEntry(entry)"
                    @save-rename="saveSidebarHistoryRename(entry)"
                    @cancel-rename="cancelSidebarHistoryRename"
                    @update:rename-draft="sidebarHistoryRenameDraft = $event"
                  />
                  <p
                    v-if="sidebarHistoryOverflowCount > 0"
                    class="sidebar-history-state-text sidebar-history-more-text"
                  >
                    {{
                      t("chat.historyMore", {
                        count: sidebarHistoryOverflowCount,
                      })
                    }}
                  </p>
                </template>
              </div>
              <div
                class="sidebar-history-panel-divider sidebar-history-panel-divider--bottom"
                aria-hidden="true"
              />
            </section>
          </div>

          <div
            v-if="item.id === 'training' && shouldShowTrainingStatusShortcut"
            ref="sidebarTrainingStatusWrapRef"
            class="sidebar-nav-children"
          >
            <div class="sidebar-history-toolbar sidebar-training-status-toolbar">
              <button
                type="button"
                class="sidebar-nav-child-button sidebar-training-status-trigger"
                :class="{ 'is-active': isSidebarTrainingStatusSelected }"
                :aria-label="
                  t('trainModelPage.trainingNowTitle', {
                    count: formatLocalizedTrainingCount(activeSidebarTrainingJobsCount),
                  })
                "
                @pointerdown="suppressTooltip('nav-training-progress')"
                @mouseenter="handleTooltipEnter('nav-training-progress')"
                @mouseleave="handleTooltipLeave('nav-training-progress')"
                @focus="handleTooltipEnter('nav-training-progress')"
                @blur="handleTooltipBlur('nav-training-progress')"
                @click="handleOpenSidebarTrainingStatus($event)"
              >
                <span
                  class="sidebar-training-status-count sidebar-training-status-count--leading"
                >
                  <span class="sidebar-training-status-count-value">
                    {{ formatLocalizedTrainingCount(activeSidebarTrainingJobsCount) }}
                  </span>
                </span>
                <span
                  v-if="!navStore.sidebarCollapsed"
                  class="sidebar-nav-child-label"
                >
                  {{ t("trainModelPage.trainingNow") }}
                </span>
                <span
                  v-if="navStore.sidebarCollapsed"
                  class="sidebar-tooltip"
                  :class="isTooltipVisible('nav-training-progress') ? 'is-visible' : ''"
                  role="tooltip"
                >
                  {{
                    t("trainModelPage.trainingNowTitle", {
                      count: formatLocalizedTrainingCount(activeSidebarTrainingJobsCount),
                    })
                  }}
                </span>
              </button>

              <button
                v-if="isSidebarTrainingStatusInlineVisible"
                type="button"
                class="sidebar-history-clear-button sidebar-history-clear-button--inline"
                @click="goToSidebarTrainingHistory"
              >
                {{ t("trainModelPage.viewDetail") }}
              </button>
            </div>

            <section
              v-if="isSidebarTrainingStatusInlineVisible"
              ref="sidebarTrainingStatusPanelRef"
              class="sidebar-history-panel sidebar-history-panel--inline sidebar-training-status-panel"
              :aria-label="t('trainModelPage.trainingStatusPopupTitle')"
            >
              <div class="sidebar-history-panel-divider" aria-hidden="true" />
              <div class="sidebar-history-panel-body sidebar-training-status-body">
                <p
                  v-if="isSidebarTrainingStatusLoading && sidebarTrainingJobs.length === 0"
                  class="sidebar-history-state-text"
                >
                  {{ t("common.loading") }}
                </p>
                <p
                  v-else-if="
                    sidebarTrainingStatusLoadError &&
                    activeSidebarTrainingJobsCount === 0
                  "
                  class="sidebar-history-state-text sidebar-history-state-text--error"
                >
                  {{ sidebarTrainingStatusLoadError }}
                </p>
                <p
                  v-else-if="activeSidebarTrainingJobsCount === 0"
                  class="sidebar-history-state-text"
                >
                  {{ t("trainModelPage.noActiveTrainingJobs") }}
                </p>
                <template v-else>
                  <article
                    v-for="job in activeSidebarTrainingJobsPreview"
                    :key="job.localId"
                    class="sidebar-training-status-card"
                  >
                    <div class="sidebar-training-status-head">
                      <h4
                        v-if="String(job.modelName || '').trim()"
                        class="sidebar-training-status-title"
                        :title="job.modelName || '-'"
                      >
                        {{ job.modelName }}
                      </h4>
                      <span
                        class="sidebar-training-status-circle"
                        :style="{
                          '--progress': normalizeJobProgress(job.progress),
                        }"
                        :aria-label="
                          `${getJobStateLabel(job.state)} ${formatJobProgress(job.progress)}`
                        "
                        :title="
                          `${getJobStateLabel(job.state)} ${formatJobProgress(job.progress)}`
                        "
                      >
                        <span class="sidebar-training-status-circle-inner">
                          {{ formatJobProgress(job.progress) }}
                        </span>
                      </span>
                    </div>
                    <p
                      v-if="String(job.datasetName || '').trim()"
                      class="sidebar-training-status-meta"
                      :title="job.datasetName || '-'"
                    >
                      {{ job.datasetName }}
                    </p>
                  </article>

                  <p
                    v-if="activeSidebarTrainingJobsOverflowCount > 0"
                    class="sidebar-history-state-text sidebar-training-status-more-text"
                  >
                    {{
                      t("trainModelPage.trainingStatusMore", {
                        count: formatLocalizedTrainingCount(
                          activeSidebarTrainingJobsOverflowCount,
                        ),
                      })
                    }}
                  </p>
                </template>
              </div>
              <div
                class="sidebar-history-panel-divider sidebar-history-panel-divider--bottom"
                aria-hidden="true"
              />
            </section>

            <section
              v-if="isSidebarTrainingStatusPopupVisible"
              ref="sidebarCollapsedTrainingStatusPopupRef"
              class="sidebar-history-panel sidebar-history-panel--popup sidebar-training-status-panel sidebar-training-status-panel--popup"
              :aria-label="t('trainModelPage.trainingStatusPopupTitle')"
            >
              <div class="sidebar-history-panel-header">
                <h3 class="sidebar-history-panel-title">
                  {{ t("trainModelPage.trainingNow") }}
                </h3>
                <button
                  type="button"
                  class="sidebar-history-clear-button"
                  @click="goToSidebarTrainingHistory"
                >
                  {{ t("trainModelPage.viewDetail") }}
                </button>
              </div>
              <div class="sidebar-history-panel-divider" aria-hidden="true" />
              <div class="sidebar-history-panel-body sidebar-training-status-body">
                <p
                  v-if="isSidebarTrainingStatusLoading && sidebarTrainingJobs.length === 0"
                  class="sidebar-history-state-text"
                >
                  {{ t("common.loading") }}
                </p>
                <p
                  v-else-if="
                    sidebarTrainingStatusLoadError &&
                    activeSidebarTrainingJobsCount === 0
                  "
                  class="sidebar-history-state-text sidebar-history-state-text--error"
                >
                  {{ sidebarTrainingStatusLoadError }}
                </p>
                <p
                  v-else-if="activeSidebarTrainingJobsCount === 0"
                  class="sidebar-history-state-text"
                >
                  {{ t("trainModelPage.noActiveTrainingJobs") }}
                </p>
                <template v-else>
                  <article
                    v-for="job in activeSidebarTrainingJobsPreview"
                    :key="job.localId"
                    class="sidebar-training-status-card sidebar-training-status-card--popup"
                  >
                    <div class="sidebar-training-status-head">
                      <h4
                        v-if="String(job.modelName || '').trim()"
                        class="sidebar-training-status-title"
                        :title="job.modelName || '-'"
                      >
                        {{ job.modelName }}
                      </h4>
                      <span
                        class="sidebar-training-status-circle"
                        :style="{
                          '--progress': normalizeJobProgress(job.progress),
                        }"
                        :aria-label="
                          `${getJobStateLabel(job.state)} ${formatJobProgress(job.progress)}`
                        "
                        :title="
                          `${getJobStateLabel(job.state)} ${formatJobProgress(job.progress)}`
                        "
                      >
                        <span class="sidebar-training-status-circle-inner">
                          {{ formatJobProgress(job.progress) }}
                        </span>
                      </span>
                    </div>
                    <p
                      v-if="String(job.datasetName || '').trim()"
                      class="sidebar-training-status-meta"
                      :title="job.datasetName || '-'"
                    >
                      {{ job.datasetName }}
                    </p>
                  </article>

                  <p
                    v-if="activeSidebarTrainingJobsOverflowCount > 0"
                    class="sidebar-history-state-text sidebar-training-status-more-text"
                  >
                    {{
                      t("trainModelPage.trainingStatusMore", {
                        count: formatLocalizedTrainingCount(
                          activeSidebarTrainingJobsOverflowCount,
                        ),
                      })
                    }}
                  </p>
                </template>
              </div>
              <div
                class="sidebar-history-panel-divider sidebar-history-panel-divider--bottom"
                aria-hidden="true"
              />
            </section>
          </div>
        </div>
      </nav>

      <div
        class="sidebar-bottom-controls mt-auto flex w-full flex-col gap-1 max-[768px]:w-auto max-[768px]:flex-row max-[768px]:items-center"
      >
        <div
          v-if="!props.isAuthenticated"
          ref="settingsWrapRef"
          class="sidebar-settings-wrap relative flex w-full justify-start max-[768px]:hidden"
        >
          <button
            ref="settingsButtonRef"
            type="button"
            class="sidebar-settings-button group/settings relative inline-flex shrink-0 items-center border-0 bg-transparent text-white transition-colors duration-150"
            :class="'w-full min-h-[50px] justify-start gap-2.5 rounded-[10px] px-3 py-2'"
            :aria-label="settingsLanguageLabel"
            :aria-expanded="isSettingsOpen ? 'true' : 'false'"
            :aria-haspopup="'menu'"
            @pointerdown="suppressTooltip('settings')"
            @mouseenter="handleTooltipEnter('settings')"
            @mouseleave="handleTooltipLeave('settings')"
            @focus="handleTooltipEnter('settings')"
            @blur="handleTooltipBlur('settings')"
            @click="toggleSettingsMenu($event)"
          >
            <span class="sidebar-settings-language-badge" aria-hidden="true">
              {{ currentSidebarLanguageOption.flag }}
            </span>
            <span
              v-if="!navStore.sidebarCollapsed"
              class="sidebar-settings-language-text"
            >
              {{ currentSidebarLanguageOption.label }}
            </span>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip sidebar-tooltip-bottom"
              :class="isTooltipVisible('settings') ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ currentSidebarLanguageOption.label }}
            </span>
          </button>

          <div
            v-if="isSettingsOpen"
            ref="settingsMenuRef"
            class="sidebar-settings-menu"
            role="dialog"
            :aria-label="settingsLanguageLabel"
          >
            <button
              v-for="option in sidebarLanguageOptions"
              :key="`sidebar-public-language-${option.value}`"
              type="button"
              class="sidebar-language-flag-button sidebar-language-flag-button--menu"
              :class="{ 'is-active': languageStore.locale === option.value }"
              :aria-label="option.ariaLabel"
              :aria-pressed="languageStore.locale === option.value ? 'true' : 'false'"
              @click="setSidebarLanguage(option.value, { closeSettings: true })"
            >
              <span aria-hidden="true" class="sidebar-language-flag-emoji">
                {{ option.flag }}
              </span>
              <span class="sidebar-language-flag-label">
                {{ option.label }}
              </span>
            </button>
          </div>
        </div>

        <div
          v-if="props.showLogin"
          ref="authWrapRef"
          class="sidebar-auth-wrap relative flex w-full justify-start max-[768px]:hidden"
        >
          <button
            type="button"
            class="sidebar-login-button relative inline-flex cursor-pointer items-center justify-center text-[0.88rem] text-white"
            :class="
              props.isAuthenticated
                ? 'w-full justify-start gap-3 border-0 bg-transparent px-1 py-1.5 font-semibold text-left'
                : 'w-full justify-start rounded-[10px] border border-white bg-black/15 px-3 py-2 font-semibold'
            "
            :aria-label="resolvedAuthAriaLabel"
            :aria-expanded="props.isAuthenticated ? String(isAuthMenuOpen) : undefined"
            :aria-haspopup="props.isAuthenticated ? 'menu' : undefined"
            @pointerdown="suppressTooltip('login')"
            @mouseenter="handleTooltipEnter('login')"
            @mouseleave="handleTooltipLeave('login')"
            @focus="handleTooltipEnter('login')"
            @blur="handleTooltipBlur('login')"
            @click="handleLoginClick($event)"
          >
            <template v-if="props.isAuthenticated">
              <span
                v-if="navStore.sidebarCollapsed"
                class="sidebar-auth-avatar sidebar-auth-avatar--collapsed"
                aria-hidden="true"
              >
                <img
                  v-if="resolvedUserPhotoUrl"
                  :src="resolvedUserPhotoUrl"
                  :alt="resolvedUserName"
                  class="sidebar-auth-avatar-image"
                />
                <span v-else class="sidebar-auth-avatar-fallback">
                  {{ resolvedUserInitials }}
                </span>
              </span>
              <template v-else>
                <span class="sidebar-auth-avatar" aria-hidden="true">
                  <img
                    v-if="resolvedUserPhotoUrl"
                    :src="resolvedUserPhotoUrl"
                    :alt="resolvedUserName"
                    class="sidebar-auth-avatar-image"
                  />
                  <span v-else class="sidebar-auth-avatar-fallback">
                    {{ resolvedUserInitials }}
                  </span>
                </span>
                <span class="sidebar-auth-copy">
                  <span class="sidebar-auth-name">{{ resolvedUserName }}</span>
                  <span class="sidebar-auth-email">
                    {{ resolvedUserEmail || resolvedLoginLabel }}
                  </span>
                </span>
              </template>
            </template>
            <template v-else>
              <AppIcon v-if="navStore.sidebarCollapsed" name="profile" />
              <span v-else>{{ resolvedLoginLabel }}</span>
            </template>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip sidebar-tooltip-bottom"
              :class="isTooltipVisible('login') ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ collapsedAuthTooltipLabel }}
            </span>
          </button>

          <div
            v-if="props.isAuthenticated && isAuthMenuOpen"
            ref="authMenuRef"
            class="sidebar-auth-menu"
            role="menu"
            :aria-label="resolvedUserName"
          >
            <div class="sidebar-auth-menu-header">
              <span class="sidebar-auth-menu-avatar" aria-hidden="true">
                <img
                  v-if="resolvedUserPhotoUrl"
                  :src="resolvedUserPhotoUrl"
                  :alt="resolvedUserName"
                  class="sidebar-auth-menu-avatar-image"
                />
                <span v-else class="sidebar-auth-menu-avatar-fallback">
                  {{ resolvedUserInitials }}
                </span>
              </span>
              <span class="sidebar-auth-menu-header-copy">
                <p class="sidebar-auth-menu-name">{{ resolvedUserName }}</p>
                <p v-if="resolvedUserEmail" class="sidebar-auth-menu-email">
                  {{ resolvedUserEmail }}
                </p>
              </span>
              <span class="sidebar-auth-menu-header-chevron" aria-hidden="true">
                <AppIcon name="chevron-right" size="sm" />
              </span>
            </div>
            <div class="sidebar-auth-menu-divider" aria-hidden="true" />
            <button
              v-if="!isGuest"
              type="button"
              class="sidebar-auth-menu-item sidebar-auth-menu-item--action"
              role="menuitem"
              @click="openProfileModal"
            >
              <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                <AppIcon name="profile" />
              </span>
              <span class="sidebar-auth-menu-item-label">
                {{ t("auth.profile.menuLabel") }}
              </span>
            </button>
            <button
              v-if="isAdmin"
              type="button"
              class="sidebar-auth-menu-item sidebar-auth-menu-item--action"
              role="menuitem"
              @click="openOrganizationPresetModal"
            >
              <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                <AppIcon name="settings" />
              </span>
              <span class="sidebar-auth-menu-item-label">
                {{ t("userAccessPage.organizationPresets.button") }}
              </span>
            </button>
            <div class="sidebar-auth-menu-language-wrap">
              <button
                type="button"
                class="sidebar-auth-menu-item sidebar-auth-menu-item--action sidebar-auth-menu-item--settings-toggle"
                role="menuitem"
                :aria-label="settingsLanguageLabel"
                :aria-expanded="String(isAuthLanguageMenuOpen)"
                :aria-haspopup="'menu'"
                @click.stop="toggleAuthLanguageMenu"
              >
                <span
                  class="sidebar-auth-menu-item-icon sidebar-auth-menu-item-icon--flag"
                  aria-hidden="true"
                >
                  <span class="sidebar-settings-language-badge sidebar-settings-language-badge--menu">
                    {{ currentSidebarLanguageOption.flag }}
                  </span>
                </span>
                <span class="sidebar-auth-menu-item-label">
                  {{ currentSidebarLanguageOption.label }}
                </span>
                <span class="sidebar-auth-language-chevron" aria-hidden="true">
                  <AppIcon :name="isAuthLanguageMenuOpen ? 'chevron-up' : 'chevron-down'" size="sm" />
                </span>
              </button>
              <div
                v-if="isAuthLanguageMenuOpen"
                class="sidebar-auth-language-popover"
                role="menu"
                :aria-label="settingsLanguageLabel"
              >
                <button
                  v-for="option in sidebarLanguageOptions"
                  :key="`sidebar-auth-language-${option.value}`"
                  type="button"
                  class="sidebar-language-flag-button sidebar-language-flag-button--menu"
                  :class="{ 'is-active': languageStore.locale === option.value }"
                  :aria-label="option.ariaLabel"
                  :aria-pressed="languageStore.locale === option.value ? 'true' : 'false'"
                  @click.stop="setSidebarLanguage(option.value, { closeAuth: true })"
                >
                  <span aria-hidden="true" class="sidebar-language-flag-emoji">
                    {{ option.flag }}
                  </span>
                  <span class="sidebar-language-flag-label">
                    {{ option.label }}
                  </span>
                </button>
              </div>
            </div>
            <div class="sidebar-auth-menu-divider" aria-hidden="true" />
            <button
              type="button"
              class="sidebar-auth-menu-item sidebar-auth-menu-item--action sidebar-auth-menu-item--logout"
              role="menuitem"
              @click="handleLogoutAction"
            >
              <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                <AppIcon name="arrow-right" />
              </span>
              <span class="sidebar-auth-menu-item-label">{{ resolvedLoginLabel }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <Teleport to="body">
      <div
        v-if="isProfileModalOpen"
        class="sidebar-profile-modal-overlay"
        @click.self="closeProfileModal"
      >
        <div
          class="sidebar-profile-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="t('auth.profile.modalTitle')"
        >
          <div class="sidebar-profile-modal-header">
            <div class="sidebar-profile-modal-heading">
              <h2 class="sidebar-profile-modal-title">
                {{ t("auth.profile.modalTitle") }}
              </h2>
            </div>
            <button
              type="button"
              class="sidebar-profile-modal-close"
              :aria-label="t('common.close')"
              @click="closeProfileModal"
            >
              <span class="app-close-glyph" aria-hidden="true"></span>
            </button>
          </div>

          <form class="sidebar-profile-modal-form" @submit.prevent="handleProfileModalSubmit">
            <div
              class="sidebar-profile-modal-summary"
              :class="isProfileEditing ? 'sidebar-profile-modal-summary--editing' : ''"
            >
              <input
                ref="profilePhotoInputRef"
                type="file"
                accept="image/*"
                class="sidebar-profile-modal-photo-input"
                @change="handleProfilePhotoSelected"
              />
              <span class="sidebar-profile-modal-avatar" aria-hidden="true">
                <img
                  v-if="profilePreviewPhotoUrl"
                  :src="profilePreviewPhotoUrl"
                  :alt="profilePreviewDisplayName"
                  class="sidebar-profile-modal-avatar-image"
                />
                <span v-else class="sidebar-profile-modal-avatar-fallback">
                  {{ profilePreviewInitials }}
                </span>
              </span>
              <button
                v-if="!isProfileEditing"
                type="button"
                class="sidebar-profile-modal-edit"
                :aria-label="t('common.edit')"
                @click="startProfileEdit"
              >
                <AppIcon name="edit" />
              </button>
              <div v-else class="sidebar-profile-modal-upload-actions">
                <button
                  type="button"
                  class="secondary-action-button sidebar-profile-modal-upload-button"
                  @click="openProfilePhotoPicker"
                >
                  {{ t("auth.profile.browsePhoto") }}
                </button>
                <AppIconActionButton
                  icon="delete"
                  :aria-label="t('auth.profile.deletePhoto')"
                  :title="t('auth.profile.deletePhoto')"
                  variant="delete"
                  :disabled="!canDeleteProfilePhoto"
                  extra-class="sidebar-profile-modal-delete-button"
                  @click="clearProfilePhoto"
                />
              </div>
            </div>

            <div class="sidebar-profile-modal-grid">
              <div
                v-if="resolvedStaffIdLabel"
                class="sidebar-profile-modal-field sidebar-profile-modal-field--full"
              >
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.staffIdLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly sidebar-profile-modal-readonly--code">
                  {{ resolvedStaffIdLabel }}
                </div>
              </div>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.lastNameLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    v-model="profileForm.lastName"
                    type="text"
                    class="sidebar-profile-modal-input"
                    :placeholder="t('auth.profile.lastNamePlaceholder')"
                    autocomplete="family-name"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.lastName || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.firstNameLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    ref="profileDisplayNameInputRef"
                    v-model="profileForm.firstName"
                    type="text"
                    class="sidebar-profile-modal-input"
                    :placeholder="t('auth.profile.firstNamePlaceholder')"
                    autocomplete="given-name"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.firstName || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.dateOfBirthLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    v-model="profileForm.dateOfBirth"
                    type="date"
                    class="sidebar-profile-modal-input"
                    autocomplete="bday"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.dateOfBirth || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.genderLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <select
                    v-model="profileForm.gender"
                    class="sidebar-profile-modal-input sidebar-profile-modal-select"
                  >
                    <option value="">{{ t("auth.profile.genderPlaceholder") }}</option>
                    <option value="male">{{ t("auth.profile.genderMale") }}</option>
                    <option value="female">{{ t("auth.profile.genderFemale") }}</option>
                    <option value="other">{{ t("auth.profile.genderOther") }}</option>
                    <option value="prefer_not_to_say">
                      {{ t("auth.profile.genderPreferNotToSay") }}
                    </option>
                  </select>
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ resolvedProfileGenderLabel }}
                </div>
              </label>

              <div class="sidebar-profile-modal-field sidebar-profile-modal-field--full">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.emailLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly">
                  {{ resolvedUserEmail || "-" }}
                </div>
              </div>

              <div class="sidebar-profile-modal-field sidebar-profile-modal-field--full">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.organizationLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly">
                  {{ resolvedUserOrganizationLabel }}
                </div>
              </div>
            </div>

            <p v-if="profileSaveError" class="sidebar-profile-modal-error">
              {{ profileSaveError }}
            </p>

            <div class="sidebar-profile-modal-actions">
              <button
                type="button"
                class="secondary-action-button"
                :disabled="isProfileSaving"
                @click="isProfileEditing ? cancelProfileEdit() : closeProfileModal()"
              >
                {{ isProfileEditing ? t("common.cancel") : t("common.close") }}
              </button>
              <button
                v-if="isProfileEditing"
                type="submit"
                class="primary-action-button"
                :disabled="isProfileSaving"
              >
                {{ isProfileSaving ? t("common.loading") : t("common.save") }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="isOrganizationPresetModalOpen"
        class="users-modal-backdrop"
      >
        <section
          class="users-modal users-modal--compact users-org-presets-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="users-org-presets-title"
        >
          <header class="users-modal-header">
            <div class="users-modal-header-copy">
              <h2 id="users-org-presets-title" class="users-modal-title">
                {{ t("userAccessPage.organizationPresets.title") }}
              </h2>
            </div>
            <button
              type="button"
              class="users-modal-close"
              :aria-label="t('common.close')"
              @click="closeOrganizationPresetModal"
            >
              <span class="app-close-glyph" aria-hidden="true"></span>
            </button>
          </header>

          <form class="users-modal-form" @submit.prevent="handleSaveOrganizationPresets">
            <div
              ref="organizationPresetMenuRef"
              class="users-modal-field users-modal-field--menu"
            >
              <span class="users-modal-label">{{ t("auth.organizationLabel") }}</span>
              <div class="users-modal-select-shell">
                <button
                  type="button"
                  class="users-modal-input users-modal-select-trigger"
                  :class="{ 'is-open': isOrganizationPresetMenuOpen }"
                  :aria-expanded="isOrganizationPresetMenuOpen ? 'true' : 'false'"
                  aria-haspopup="listbox"
                  :disabled="organizations.length === 0"
                  @click="toggleOrganizationPresetMenu($event)"
                >
                  <span
                    class="users-modal-select-trigger-text"
                    :class="{ 'is-placeholder': !selectedOrganizationPresetLabel }"
                  >
                    {{ selectedOrganizationPresetLabel || t("auth.organizationPlaceholder") }}
                  </span>
                  <AppIcon name="chevron-down" size="sm" />
                </button>

                <Teleport to="body">
                  <div
                    v-if="isOrganizationPresetMenuOpen"
                    class="users-modal-select-dropdown users-modal-select-dropdown--floating"
                    :style="organizationPresetMenuStyle"
                    role="listbox"
                    :aria-label="t('auth.organizationLabel')"
                  >
                    <button
                      v-for="organization in organizations"
                      :key="`users-org-preset-${organization.id}`"
                      type="button"
                      class="users-modal-select-option"
                      :class="{ active: Number(organization.id) === Number(selectedOrganizationPresetId) }"
                      :aria-selected="Number(organization.id) === Number(selectedOrganizationPresetId) ? 'true' : 'false'"
                      @click="selectOrganizationPresetOrg(organization)"
                    >
                      <span>{{ organization.name }}</span>
                      <AppIcon
                        name="check"
                        size="sm"
                        class="users-modal-select-option-check"
                        :class="{ visible: Number(organization.id) === Number(selectedOrganizationPresetId) }"
                      />
                    </button>
                  </div>
                </Teleport>
              </div>
            </div>

            <div class="users-org-presets-list">
              <div
                v-for="(presetValue, index) in organizationPresetDraft"
                :key="`users-org-preset-row-${index}`"
                class="users-org-presets-row"
              >
                <input
                  v-model="organizationPresetDraft[index]"
                  type="text"
                  class="users-modal-input users-org-presets-input"
                  :placeholder="t('userAccessPage.organizationPresets.keysPlaceholder')"
                />
                <button
                  type="button"
                  class="secondary-action-button users-org-presets-remove"
                  :disabled="organizationPresetDraft.length <= 1"
                  :aria-label="t('common.delete')"
                  :title="t('common.delete')"
                  @click="removeOrganizationPresetField(index)"
                >
                  <AppIcon name="delete" size="sm" />
                </button>
              </div>
              <button
                type="button"
                class="secondary-action-button users-org-presets-add"
                @click="addOrganizationPresetField"
              >
                {{ t("userAccessPage.organizationPresets.addKey") }}
              </button>
            </div>

            <p v-if="organizationPresetError" class="users-modal-error">
              {{ organizationPresetError }}
            </p>

            <footer class="users-modal-footer">
              <button
                type="button"
                class="secondary-action-button"
                :disabled="isSavingOrganizationPresets"
                @click="closeOrganizationPresetModal"
              >
                {{ t("common.cancel") }}
              </button>
              <button
                type="submit"
                class="primary-action-button"
                :disabled="isSavingOrganizationPresets"
              >
                {{ isSavingOrganizationPresets ? t("userAccessPage.modal.saving") : t("common.save") }}
              </button>
            </footer>
          </form>
        </section>
      </div>
    </Teleport>
  </aside>
</template>

<script setup>
/**
 * Purpose: Render primary navigation tabs and route switching logic.
 * Used by: src/components/AppShell.vue
 * Created for: Keep navigation behavior in one reusable component.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import AppIcon from "./ui/AppIcon.vue";
import AppIconActionButton from "./ui/AppIconActionButton.vue";
import HistoryItemCard from "./chat/HistoryItemCard.vue";
import { useNavStore } from "@/stores/navigation";
import { useLanguageStore } from "@/stores/language";
import { useConfiguredAuthStore } from "@/auth/runtime/store";
import {
  clearChatHistoryApi,
  deleteChatHistoryByIdApi,
  fetchChatHistoryListApi,
  fetchTrainingJobsApi,
  renameChatHistoryByIdApi,
  uploadProfilePhotoApi,
  fetchOrganizationsApi,
  updateOrganizationPresetsApi,
} from "@/composables/backendApi";
import { getApiErrorMessage } from "@/composables/apiError";
import {
  formatHistoryTimestamp,
  looksLikeConversationId,
  sanitizeHistoryTitle,
  sortHistoryItems,
} from "@/composables/chatHistoryUtils";
import { formatModelDisplayName } from "@/composables/modelType";
import {
  formatJobProgress,
  getJobStateLabel,
  isTrainingJobActive,
  normalizeJobProgress,
} from "@/composables/trainingJobUtils";
import { useAppDialog } from "@/composables/useAppDialog";

// emit: Event emitter for this component.
const emit = defineEmits(["navigate", "login"]);
// props: Component props definition.
const props = defineProps({
  showLogin: {
    type: Boolean,
    default: true,
  },
  loginLabel: {
    type: String,
    default: "",
  },
  isAuthenticated: {
    type: Boolean,
    default: false,
  },
  userName: {
    type: String,
    default: "",
  },
  userEmail: {
    type: String,
    default: "",
  },
  userPhotoUrl: {
    type: String,
    default: "",
  },
  items: {
    type: Array,
    default: () => [],
  },
});

// route: Current route object (params/query/path info).
const route = useRoute();
// router: Router instance used for navigation actions.
const router = useRouter();
// navStore: Local value/helper used by this component.
const navStore = useNavStore();
// languageStore: Local value/helper used by this component.
const languageStore = useLanguageStore();
const authStore = useConfiguredAuthStore();
const { t, te } = useI18n();
const { alertDialog, confirmDialog } = useAppDialog();
const sidebarBrandContentClass = computed(() =>
  navStore.sidebarCollapsed
    ? "w-[72px]"
    : "w-full max-w-[332px]",
);
const sidebarBrandTitleStyle = computed(() => {
  const baseStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: "48px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    wordBreak: "keep-all",
    textWrap: "nowrap",
    fontWeight: "700",
  };

  if (languageStore.locale !== "km") {
    return baseStyle;
  }

  return {
    ...baseStyle,
    fontSize: "1.08rem",
    lineHeight: "1.1",
    letterSpacing: "0",
  };
});
const settingsLanguageLabel = computed(() => t("navigation.language"));
const sidebarLanguageOptions = computed(() => [
  {
    value: "en",
    flag: "🇺🇸",
    shortLabel: "EN",
    label: "English",
    ariaLabel: t("navigation.switchToEnglish"),
  },
  {
    value: "km",
    flag: "🇰🇭",
    shortLabel: "KH",
    label: "ភាសាខ្មែរ",
    ariaLabel: t("navigation.switchToKhmer"),
  },
]);
const currentSidebarLanguageOption = computed(
  () =>
    sidebarLanguageOptions.value.find((option) => option.value === languageStore.locale) ||
    sidebarLanguageOptions.value[0],
);
const formatLocalizedTrainingCount = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return String(value ?? "");
  }

  return new Intl.NumberFormat("en-US").format(parsed);
};
const sidebarShellRef = ref(null);
const settingsWrapRef = ref(null);
const settingsButtonRef = ref(null);
const settingsMenuRef = ref(null);
const isSettingsOpen = ref(false);
const authWrapRef = ref(null);
const authMenuRef = ref(null);
const sidebarPanelRef = ref(null);
const isAuthMenuOpen = ref(false);
const isAuthLanguageMenuOpen = ref(false);
const isChatHistoryShortcutExpanded = ref(false);
const isProfileModalOpen = ref(false);
const isProfileEditing = ref(false);
const isProfileSaving = ref(false);
const profileSaveError = ref("");
const sidebarHistoryWrapRef = ref(null);
const sidebarHistoryPanelRef = ref(null);
const sidebarCollapsedHistoryPopupRef = ref(null);
const isCollapsedHistoryPopupOpen = ref(false);
const sidebarTrainingStatusWrapRef = ref(null);
const sidebarTrainingStatusPanelRef = ref(null);
const sidebarCollapsedTrainingStatusPopupRef = ref(null);
const isCollapsedTrainingStatusPopupOpen = ref(false);
const isSidebarHistoryLoading = ref(false);
const isSidebarHistoryActionInProgress = ref(false);
const sidebarHistoryLoadError = ref("");
const sidebarHistoryItems = ref([]);
const isSidebarTrainingStatusLoading = ref(false);
const sidebarTrainingStatusLoadError = ref("");
const sidebarTrainingJobs = ref([]);
const sidebarOpenHistoryActionMenuId = ref("");
const sidebarEditingHistoryId = ref("");
const sidebarHistoryRenameDraft = ref("");
const sidebarHistoryActionMenuStyle = ref({
  top: "0px",
  left: "0px",
});
const profileDisplayNameInputRef = ref(null);
const profilePhotoInputRef = ref(null);
const profilePhotoFile = ref(null);
const profilePhotoPreviewUrl = ref("");
const isProfilePhotoRemoved = ref(false);
const profileForm = ref({
  firstName: "",
  lastName: "",
  photoURL: "",
  dateOfBirth: "",
  gender: "",
});

const isOrganizationPresetModalOpen = ref(false);
const isOrganizationPresetMenuOpen = ref(false);
const isSavingOrganizationPresets = ref(false);
const organizationPresetError = ref("");
const selectedOrganizationPresetId = ref(0);
const organizationPresetDraft = ref([]);
const organizations = ref([]);
const organizationPresetMenuRef = ref(null);

const organizationPresetMenuStyle = ref({
  top: "0px",
  left: "0px",
  width: "0px",
  maxHeight: "320px",
  transform: "none",
});

const isGuest = computed(() => {
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  return normalizedRole === "guest";
});

const isAdmin = computed(() => {
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  return normalizedRole === "admin";
});

watch(
  isGuest,
  (newVal) => {
    if (newVal) {
      navStore.setSidebarCollapsed(true);
    }
  },
  { immediate: true },
);
const collapseToggleTop = ref(null);
const sidebarBrandBlockRef = ref(null);
const isCollapseToggleVisible = ref(false);
const visibleTooltipId = ref("");
const tooltipHoldId = ref("");
const suppressCollapsedTooltipsUntilLeave = ref(false);
let tooltipTimer = null;
let sidebarTrainingStatusPollerId = null;
const SIDEBAR_HISTORY_PREVIEW_LIMIT = 7;
const SIDEBAR_TRAINING_STATUS_PREVIEW_LIMIT = 4;
const SIDEBAR_TRAINING_STATUS_POLL_INTERVAL_MS = 15000;
const getGlobalCollapsedTooltipSuppressed = () =>
  Boolean(globalThis.__appSidebarCollapsedTooltipSuppressed);
const setGlobalCollapsedTooltipSuppressed = (value) => {
  globalThis.__appSidebarCollapsedTooltipSuppressed = Boolean(value);
};

// defaultSidebarItems: Constant options/config data for this component.
const defaultSidebarItems = [
  {
    id: "userrequest",
    iconName: "users",
  },
  {
    id: "data",
    iconName: "data",
  },
  {
    id: "training",
    iconName: "training",
  },
  {
    id: "chat",
    iconName: "chat",
  },
  {
    id: "modelHosting",
    iconName: "link",
  },
];
const sidebarItemOrder = ["userrequest", "data", "training", "chat", "modelHosting"];
const sidebarItemOrderMap = new Map(
  sidebarItemOrder.map((itemId, index) => [itemId, index]),
);

// resolveIconName: Helper function used by this component.
const resolveIconName = (item) => {
  const rawValue = String(item?.iconName ?? item?.icon ?? "").trim();
  if (!rawValue || rawValue.includes("<")) {
    return "circle-help";
  }
  return rawValue;
};

// sidebarItems: Computed value derived from reactive state.
const sidebarItems = computed(() => {
  const sourceItems =
    Array.isArray(props.items) && props.items.length > 0
      ? props.items
      : defaultSidebarItems;
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  const isAdmin = normalizedRole === "admin";
  const isGuestRole = normalizedRole === "guest";

  const visibleItems = sourceItems.filter((item) => {
    const itemId = String(item?.id ?? "");
    if (isGuestRole) {
      return itemId === "chat";
    }
    if (itemId === "userrequest") {
      return isAdmin;
    }
    return true;
  });

  const visibleItemsById = new Map(
    visibleItems.map((item) => [String(item?.id ?? ""), item]),
  );

  const orderedItems = sidebarItemOrder
    .map((itemId) => visibleItemsById.get(itemId))
    .filter(Boolean);

  const remainingItems = visibleItems.filter((item) => {
    const itemId = String(item?.id ?? "");
    return !sidebarItemOrderMap.has(itemId);
  });

  return [...orderedItems, ...remainingItems].map((item) => {
    const itemId = String(item?.id ?? "");
    const translationKey = `navigation.${itemId}`;
    const localizedLabel = itemId && te(translationKey)
      ? t(translationKey)
      : String(item?.label ?? "");
    return {
      ...item,
      label: localizedLabel,
    };
  });
});

const normalizeSidebarHistoryItems = (payload) => {
  const rawList = Array.isArray(payload?.history)
    ? payload.history
    : Array.isArray(payload)
      ? payload
      : [];

  return rawList.map((entry, index) => {
    const historyRecordId = String(
      entry?.id ??
        entry?.history_id ??
        entry?.historyId ??
        entry?.record_id ??
        "",
    ).trim();
    const conversationId = String(
      entry?.conversation_id ??
        entry?.conversationId ??
        entry?.conversation?.conversation_id ??
        entry?.conversation?.id ??
        historyRecordId ??
        "",
    ).trim();
    const normalizedConversationId =
      conversationId || historyRecordId || `history-${index}`;
    const normalizedHistoryId =
      historyRecordId || conversationId || `history-${index}`;

    const firstMessage = Array.isArray(entry?.messages) ? entry.messages[0] : null;
    const previewRaw =
      String(
        firstMessage?.text ??
          firstMessage?.content ??
          firstMessage?.message ??
          entry?.preview ??
          "",
      ).trim();
    const preview = looksLikeConversationId(
      previewRaw,
      conversationId || normalizedConversationId,
    )
      ? ""
      : previewRaw;

    const timestamp = entry?.updated_at ?? entry?.created_at ?? "";
    const incomingTitle = String(entry?.title ?? "").trim();
    const normalizedTitle =
      sanitizeHistoryTitle(
        incomingTitle,
        conversationId || normalizedConversationId,
      ) ||
      preview ||
      `Conversation ${index + 1}`;

    return {
      id: normalizedHistoryId,
      historyRecordId,
      conversationId,
      title: normalizedTitle,
      updatedAtRaw: timestamp,
      updatedAtLabel: formatHistoryTimestamp(timestamp),
    };
  });
};

const getSidebarHistoryContainerElement = () =>
  sidebarCollapsedHistoryPopupRef.value ||
  sidebarHistoryPanelRef.value ||
  sidebarHistoryWrapRef.value ||
  null;

const cancelSidebarHistoryRename = (force = false) => {
  if (isSidebarHistoryActionInProgress.value && !force) {
    return;
  }
  sidebarEditingHistoryId.value = "";
  sidebarHistoryRenameDraft.value = "";
};

const closeSidebarHistoryPopup = () => {
  isCollapsedHistoryPopupOpen.value = false;
};

const closeSidebarHistoryInteractions = ({ closePopup = true } = {}) => {
  sidebarOpenHistoryActionMenuId.value = "";
  cancelSidebarHistoryRename();
  if (closePopup) {
    closeSidebarHistoryPopup();
  }
};

const loadSidebarHistory = async () => {
  if (!shouldShowChatHistoryShortcut.value) {
    return;
  }

  isSidebarHistoryLoading.value = true;
  sidebarHistoryLoadError.value = "";
  try {
    const response = await fetchChatHistoryListApi();
    sidebarHistoryItems.value = sortHistoryItems(
      normalizeSidebarHistoryItems(response.data),
    );
  } catch (error) {
    console.error("Failed to load sidebar chat history:", error);
    sidebarHistoryLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyLoadFailed"),
    );
  } finally {
    isSidebarHistoryLoading.value = false;
  }
};

const closeSidebarTrainingStatusPopup = () => {
  isCollapsedTrainingStatusPopupOpen.value = false;
};

const closeSidebarTrainingStatusInteractions = ({ closePopup = true } = {}) => {
  if (closePopup) {
    closeSidebarTrainingStatusPopup();
  }
};

const calculateSidebarTrainingJobElapsedSeconds = ({
  startedAt,
  endedAt,
  state,
  elapsedSeconds,
}) => {
  const safeStartedAt = Number(startedAt || Date.now()) || Date.now();
  const safeEndedAt = Number(endedAt || 0) || 0;
  const persistedElapsed = Number(elapsedSeconds || 0) || 0;

  if (safeEndedAt > 0) {
    return Math.max(0, Math.floor((safeEndedAt - safeStartedAt) / 1000));
  }

  if (isTrainingJobActive({ state })) {
    return Math.max(0, Math.floor((Date.now() - safeStartedAt) / 1000));
  }

  return Math.max(0, persistedElapsed);
};

const normalizeSidebarTrainingJobRecord = (item, index = 0) => {
  const taskId = String(item?.task_id ?? item?.taskId ?? "").trim();
  const startedAt =
    Number(item?.started_at ?? item?.startedAt ?? Date.now()) || Date.now();
  const endedAt = Number(item?.ended_at ?? item?.endedAt ?? 0) || 0;
  const state =
    String(item?.state ?? item?.status ?? "idle").trim().toLowerCase() || "idle";
  const modelName = formatModelDisplayName(
    String(item?.model_name ?? item?.modelName ?? "").trim(),
    item?.model_type ?? item?.modelType,
  );
  const datasetName = String(item?.dataset_name ?? item?.datasetName ?? "").trim();
  const progressValue =
    item?.progress === null || item?.progress === undefined
      ? null
      : normalizeJobProgress(item.progress);

  return {
    localId: taskId || `sidebar-training-job-${startedAt}-${index}`,
    taskId,
    modelName,
    datasetName,
    state,
    stage: String(item?.stage || "").trim(),
    progress: progressValue,
    startedAt,
    endedAt,
    elapsedSeconds: calculateSidebarTrainingJobElapsedSeconds({
      startedAt,
      endedAt,
      state,
      elapsedSeconds: item?.elapsed_seconds ?? item?.elapsedSeconds ?? 0,
    }),
  };
};

const applySidebarTrainingJobs = (records) => {
  sidebarTrainingJobs.value = Array.isArray(records)
    ? records
        .filter((item) => item && typeof item === "object")
        .map((item, index) => normalizeSidebarTrainingJobRecord(item, index))
    : [];
};

const loadSidebarTrainingStatus = async () => {
  if (!shouldShowTrainingStatusShortcut.value || isSidebarTrainingStatusLoading.value) {
    return;
  }

  isSidebarTrainingStatusLoading.value = true;
  sidebarTrainingStatusLoadError.value = "";
  try {
    const response = await fetchTrainingJobsApi({ timeout: 12000 });
    const records = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
        ? response.data
        : [];
    applySidebarTrainingJobs(records);
  } catch (error) {
    console.error("Failed to load sidebar training status:", error);
    sidebarTrainingStatusLoadError.value = getApiErrorMessage(
      error,
      t("trainModelPage.trainingStatusLoadFailed"),
    );
  } finally {
    isSidebarTrainingStatusLoading.value = false;
  }
};

const startSidebarTrainingStatusPolling = () => {
  if (sidebarTrainingStatusPollerId) {
    return;
  }

  sidebarTrainingStatusPollerId = window.setInterval(() => {
    void loadSidebarTrainingStatus();
  }, SIDEBAR_TRAINING_STATUS_POLL_INTERVAL_MS);
};

const stopSidebarTrainingStatusPolling = () => {
  if (!sidebarTrainingStatusPollerId) {
    return;
  }

  clearInterval(sidebarTrainingStatusPollerId);
  sidebarTrainingStatusPollerId = null;
};

const handleOpenSidebarTrainingStatus = (event) => {
  suppressTooltip("nav-training-progress");
  event?.currentTarget?.blur?.();
  emit("navigate", "training");
  closeAuthMenu();
  closeSettingsMenu();

  if (navStore.sidebarCollapsed) {
    isCollapsedTrainingStatusPopupOpen.value = !isCollapsedTrainingStatusPopupOpen.value;
    if (isCollapsedTrainingStatusPopupOpen.value) {
      void loadSidebarTrainingStatus();
    } else {
      closeSidebarTrainingStatusInteractions({ closePopup: false });
    }
    return;
  }

  void loadSidebarTrainingStatus();
};

const goToSidebarTrainingHistory = () => {
  closeSidebarTrainingStatusInteractions();
  router.push({
    path: "/training",
    hash: "#training-history-section",
  });
};

const handleSidebarHistoryScroll = () => {
  if (sidebarOpenHistoryActionMenuId.value) {
    sidebarOpenHistoryActionMenuId.value = "";
  }
  if (sidebarEditingHistoryId.value) {
    cancelSidebarHistoryRename();
  }
};

const handleSidebarHistoryBodyClick = (event) => {
  const target = event?.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (sidebarOpenHistoryActionMenuId.value) {
    const clickedInsideActions =
      target.closest(".history-item-actions") ||
      target.closest(".history-item-menu");
    if (!clickedInsideActions) {
      sidebarOpenHistoryActionMenuId.value = "";
    }
  }

  if (sidebarEditingHistoryId.value) {
    const clickedInsideRename =
      target.closest(".history-item-editing") ||
      target.closest(".history-item-menu");
    if (!clickedInsideRename) {
      cancelSidebarHistoryRename();
    }
  }
};

const toggleSidebarHistoryItemMenu = (historyId, event) => {
  if (isSidebarHistoryActionInProgress.value) {
    return;
  }
  const normalizedId = String(historyId ?? "").trim();
  if (!normalizedId) {
    return;
  }

  if (sidebarOpenHistoryActionMenuId.value === normalizedId) {
    sidebarOpenHistoryActionMenuId.value = "";
    return;
  }

  const trigger =
    event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;

  if (trigger) {
    const rect = trigger.getBoundingClientRect();
    const viewportWidth =
      window.innerWidth || document.documentElement.clientWidth || 0;
    sidebarHistoryActionMenuStyle.value = {
      top: `${rect.bottom + 6}px`,
      right: `${Math.max(8, viewportWidth - rect.right)}px`,
    };
  }

  sidebarOpenHistoryActionMenuId.value = normalizedId;
};

const renameSidebarHistoryEntry = async (entry) => {
  const historyId = String(entry?.id ?? "").trim();
  if (!historyId || isSidebarHistoryActionInProgress.value) {
    return;
  }

  sidebarOpenHistoryActionMenuId.value = "";
  sidebarEditingHistoryId.value = historyId;
  sidebarHistoryRenameDraft.value = sanitizeHistoryTitle(entry?.title, historyId);

  await nextTick();
  const renameInput = getSidebarHistoryContainerElement()?.querySelector?.(
    ".history-rename-input",
  );
  if (renameInput instanceof HTMLInputElement) {
    renameInput.focus();
    renameInput.select();
  }
};

const saveSidebarHistoryRename = async (entry) => {
  const historyId = String(entry?.id ?? "").trim();
  if (!historyId || isSidebarHistoryActionInProgress.value) {
    return;
  }

  const currentTitle = sanitizeHistoryTitle(entry?.title, historyId);
  const nextTitle = sanitizeHistoryTitle(sidebarHistoryRenameDraft.value, historyId);
  if (!nextTitle) {
    cancelSidebarHistoryRename();
    return;
  }

  if (nextTitle === currentTitle) {
    cancelSidebarHistoryRename();
    return;
  }

  isSidebarHistoryActionInProgress.value = true;
  sidebarHistoryLoadError.value = "";
  try {
    const payload = {
      title: nextTitle,
      name: nextTitle,
      conversation_name: nextTitle,
    };
    await renameChatHistoryByIdApi(historyId, payload);
    const nowIso = new Date().toISOString();
    sidebarHistoryItems.value = sortHistoryItems(
      sidebarHistoryItems.value.map((item) =>
        item.id === historyId
          ? {
              ...item,
              title: nextTitle,
              updatedAtRaw: nowIso,
              updatedAtLabel: formatHistoryTimestamp(nowIso),
            }
          : item,
      ),
    );
    cancelSidebarHistoryRename(true);
  } catch (error) {
    console.error("Failed to rename sidebar history entry:", error);
    sidebarHistoryLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyRenameFailed"),
    );
    await nextTick();
    const renameInput = getSidebarHistoryContainerElement()?.querySelector?.(
      ".history-rename-input",
    );
    if (renameInput instanceof HTMLInputElement) {
      renameInput.focus();
      renameInput.select();
    }
  } finally {
    isSidebarHistoryActionInProgress.value = false;
  }
};

const deleteSidebarHistoryEntry = async (entry) => {
  const historyId = String(entry?.id ?? "").trim();
  if (!historyId || isSidebarHistoryActionInProgress.value) {
    return;
  }

  sidebarOpenHistoryActionMenuId.value = "";
  if (sidebarEditingHistoryId.value === historyId) {
    cancelSidebarHistoryRename();
  }

  const confirmed = await confirmDialog(t("chat.deleteHistoryConfirm"), {
    title: t("chat.historyPanelTitle"),
    variant: "warning",
    confirmText: t("common.delete"),
    cancelText: t("common.cancel"),
  });
  if (!confirmed) {
    return;
  }

  isSidebarHistoryActionInProgress.value = true;
  sidebarHistoryLoadError.value = "";
  try {
    await deleteChatHistoryByIdApi(historyId);
    sidebarHistoryItems.value = sidebarHistoryItems.value.filter(
      (item) => item.id !== historyId,
    );
  } catch (error) {
    console.error("Failed to delete sidebar history entry:", error);
    sidebarHistoryLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyDeleteFailed"),
    );
  } finally {
    isSidebarHistoryActionInProgress.value = false;
  }
};

const clearSidebarHistory = async () => {
  if (
    isSidebarHistoryActionInProgress.value ||
    sidebarHistoryItems.value.length === 0
  ) {
    return;
  }

  sidebarOpenHistoryActionMenuId.value = "";
  cancelSidebarHistoryRename();

  const confirmed = await confirmDialog(t("chat.clearHistoryConfirm"), {
    title: t("chat.historyPanelTitle"),
    variant: "warning",
    confirmText: t("chat.clearAllHistory"),
    cancelText: t("common.cancel"),
  });
  if (!confirmed) {
    return;
  }

  isSidebarHistoryActionInProgress.value = true;
  sidebarHistoryLoadError.value = "";
  try {
    await clearChatHistoryApi();
    sidebarHistoryItems.value = [];
    await alertDialog(t("chat.historyCleared"), {
      title: t("chat.historyPanelTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to clear sidebar history:", error);
    sidebarHistoryLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyClearFailed"),
    );
  } finally {
    isSidebarHistoryActionInProgress.value = false;
  }
};

const continueSidebarHistoryConversation = async (entry) => {
  const historyId = String(
    entry?.historyRecordId ??
      entry?.id ??
      entry?.conversationId ??
      "",
  ).trim();
  if (!historyId) {
    return;
  }

  closeSidebarHistoryInteractions();
  isCollapsedHistoryPopupOpen.value = false;
  await router.push({
    path: "/chat",
    query: {
      resume_history: historyId,
    },
  });
};

const resolvedLoginLabel = computed(() => props.loginLabel || t("common.logIn"));
const resolvedUserName = computed(() => {
  const explicitName = String(props.userName || "").trim();
  if (explicitName) {
    return explicitName;
  }
  return resolvedLoginLabel.value;
});
const resolvedUserEmail = computed(() => String(props.userEmail || "").trim());
const resolvedUserPhotoUrl = computed(() => String(props.userPhotoUrl || "").trim());
const resolvedUserInitials = computed(() => {
  const source = resolvedUserName.value;
  const parts = source
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  const letters = source.replace(/[^a-zA-Z0-9]+/g, "");
  return String(letters.slice(0, 2) || "?").toUpperCase();
});
const resolvedUserOrganizationLabel = computed(() => {
  const explicitName = String(authStore.backendUser?.organization_name || "").trim();
  if (explicitName) {
    return explicitName;
  }
  const orgId = authStore.backendUser?.org_id;
  return orgId == null ? "-" : String(orgId);
});
const resolvedStaffIdLabel = computed(() => String(authStore.backendUser?.staff_id || "").trim());
const splitNameParts = (value) => {
  const normalized = String(value || "").trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { firstName: "", lastName: "" };
  }
  const parts = normalized.split(" ");
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }
  return {
    firstName: parts.slice(1).join(" "),
    lastName: parts[0],
  };
};
const readStoredProfileMeta = () => {
  return {
    firstName: String(authStore.backendUser?.first_name || "").trim(),
    lastName: String(authStore.backendUser?.last_name || "").trim(),
    dateOfBirth: String(authStore.backendUser?.date_of_birth || "").trim(),
    gender: String(authStore.backendUser?.gender || "").trim(),
  };
};
const writeStoredProfileMeta = () => {};
const profilePreviewDisplayName = computed(() => {
  const candidate = `${String(profileForm.value.firstName || "").trim()} ${String(
    profileForm.value.lastName || "",
  ).trim()}`
    .replace(/\s+/g, " ")
    .trim();
  return candidate || resolvedUserName.value || resolvedLoginLabel.value;
});
const profilePreviewPhotoUrl = computed(() =>
  isProfilePhotoRemoved.value
    ? profilePhotoPreviewUrl.value || String(profileForm.value.photoURL || "").trim()
    : profilePhotoPreviewUrl.value ||
      String(profileForm.value.photoURL || "").trim() ||
      resolvedUserPhotoUrl.value,
);
const canDeleteProfilePhoto = computed(() =>
  Boolean(
    profilePhotoPreviewUrl.value ||
    String(profileForm.value.photoURL || "").trim() ||
    (!isProfilePhotoRemoved.value && resolvedUserPhotoUrl.value),
  ),
);
const profilePreviewInitials = computed(() => {
  const source = profilePreviewDisplayName.value;
  const parts = source
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  const letters = source.replace(/[^a-zA-Z0-9]+/g, "");
  return String(letters.slice(0, 2) || "?").toUpperCase();
});
const resolvedProfileGenderLabel = computed(() => {
  const gender = String(profileForm.value.gender || "").trim();
  if (!gender) {
    return "-";
  }
  if (gender === "male") {
    return t("auth.profile.genderMale");
  }
  if (gender === "female") {
    return t("auth.profile.genderFemale");
  }
  if (gender === "other") {
    return t("auth.profile.genderOther");
  }
  if (gender === "prefer_not_to_say") {
    return t("auth.profile.genderPreferNotToSay");
  }
  return gender;
});
const collapsedAuthTooltipLabel = computed(() => {
  if (!props.isAuthenticated) {
    return resolvedLoginLabel.value;
  }
  if (resolvedUserEmail.value) {
    return `${resolvedUserName.value} - ${resolvedUserEmail.value}`;
  }
  return `${resolvedUserName.value} - ${resolvedLoginLabel.value}`;
});
const resolvedAuthAriaLabel = computed(() => {
  if (!props.isAuthenticated) {
    return resolvedLoginLabel.value;
  }
  if (resolvedUserEmail.value) {
    return `${resolvedUserName.value}, ${resolvedUserEmail.value}, ${resolvedLoginLabel.value}`;
  }
  return `${resolvedUserName.value}, ${resolvedLoginLabel.value}`;
});
const collapseToggleStyle = computed(() => {
  return collapseToggleTop.value == null ? undefined : { top: `${collapseToggleTop.value}px` };
});
const shouldShowChatHistoryShortcut = computed(
  () =>
    !isGuest.value &&
    currentSelectedItemId.value === "chat" &&
    isChatHistoryShortcutExpanded.value,
);
const shouldShowTrainingStatusShortcut = computed(
  () => currentSelectedItemId.value === "training",
);
const isSidebarHistoryInlineVisible = computed(
  () => shouldShowChatHistoryShortcut.value && !navStore.sidebarCollapsed,
);
const isSidebarHistoryPopupVisible = computed(
  () =>
    shouldShowChatHistoryShortcut.value &&
    navStore.sidebarCollapsed &&
    isCollapsedHistoryPopupOpen.value,
);
const isChatHistorySelected = computed(
  () => isSidebarHistoryInlineVisible.value || isSidebarHistoryPopupVisible.value,
);
const sidebarHistoryItemsPreview = computed(() =>
  sidebarHistoryItems.value.slice(0, SIDEBAR_HISTORY_PREVIEW_LIMIT),
);
const sidebarHistoryOverflowCount = computed(() =>
  Math.max(0, sidebarHistoryItems.value.length - sidebarHistoryItemsPreview.value.length),
);
const isSidebarTrainingStatusInlineVisible = computed(
  () => shouldShowTrainingStatusShortcut.value && !navStore.sidebarCollapsed,
);
const isSidebarTrainingStatusPopupVisible = computed(
  () =>
    shouldShowTrainingStatusShortcut.value &&
    navStore.sidebarCollapsed &&
    isCollapsedTrainingStatusPopupOpen.value,
);
const isSidebarTrainingStatusSelected = computed(
  () =>
    isSidebarTrainingStatusInlineVisible.value ||
    isSidebarTrainingStatusPopupVisible.value,
);
const activeSidebarTrainingJobs = computed(() =>
  [...sidebarTrainingJobs.value]
    .filter((job) => isTrainingJobActive(job))
    .sort(
      (left, right) =>
        Number(right?.startedAt || 0) - Number(left?.startedAt || 0),
    ),
);
const activeSidebarTrainingJobsCount = computed(
  () => activeSidebarTrainingJobs.value.length,
);
const activeSidebarTrainingJobsPreview = computed(() =>
  activeSidebarTrainingJobs.value.slice(0, SIDEBAR_TRAINING_STATUS_PREVIEW_LIMIT),
);
const activeSidebarTrainingJobsOverflowCount = computed(() =>
  Math.max(
    0,
    activeSidebarTrainingJobsCount.value -
      activeSidebarTrainingJobsPreview.value.length,
  ),
);

const closeSettingsMenu = () => {
  isSettingsOpen.value = false;
};

const closeAuthMenu = () => {
  isAuthMenuOpen.value = false;
  isAuthLanguageMenuOpen.value = false;
};

const loadProfileForm = () => {
  const storedProfileMeta = readStoredProfileMeta();
  const nameParts =
    storedProfileMeta.firstName || storedProfileMeta.lastName
      ? {
          firstName: storedProfileMeta.firstName,
          lastName: storedProfileMeta.lastName,
        }
      : splitNameParts(resolvedUserName.value);

  profileForm.value = {
    firstName: nameParts.firstName,
    lastName: nameParts.lastName,
    photoURL: resolvedUserPhotoUrl.value,
    dateOfBirth: storedProfileMeta.dateOfBirth,
    gender: storedProfileMeta.gender,
  };
  isProfilePhotoRemoved.value = false;
};

const clearProfilePhotoPreview = () => {
  if (profilePhotoPreviewUrl.value?.startsWith("blob:")) {
    URL.revokeObjectURL(profilePhotoPreviewUrl.value);
  }
  profilePhotoPreviewUrl.value = "";
};

const resetProfilePhotoSelection = () => {
  clearProfilePhotoPreview();
  profilePhotoFile.value = null;
  if (profilePhotoInputRef.value) {
    profilePhotoInputRef.value.value = "";
  }
};

const openProfileModal = async () => {
  closeAuthMenu();
  profileSaveError.value = "";
  isProfileEditing.value = false;
  resetProfilePhotoSelection();
  loadProfileForm();
  isProfileModalOpen.value = true;
};

const closeProfileModal = (force = false) => {
  if (!force && isProfileSaving.value) {
    return;
  }
  isProfileModalOpen.value = false;
  isProfileEditing.value = false;
  profileSaveError.value = "";
  resetProfilePhotoSelection();
};

const startProfileEdit = async () => {
  profileSaveError.value = "";
  isProfileEditing.value = true;
  await nextTick();
  profileDisplayNameInputRef.value?.focus?.();
  profileDisplayNameInputRef.value?.select?.();
};

const cancelProfileEdit = () => {
  if (isProfileSaving.value) {
    return;
  }
  profileSaveError.value = "";
  isProfileEditing.value = false;
  resetProfilePhotoSelection();
  loadProfileForm();
};

const openProfilePhotoPicker = () => {
  profilePhotoInputRef.value?.click?.();
};

const clearProfilePhoto = () => {
  resetProfilePhotoSelection();
  profileForm.value.photoURL = "";
  isProfilePhotoRemoved.value = true;
  profileSaveError.value = "";
};

const handleProfilePhotoSelected = (event) => {
  const nextFile = event?.target?.files?.[0];
  if (!nextFile) {
    return;
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(String(nextFile.type || "").toLowerCase())) {
    profileSaveError.value = t("auth.profile.photoUploadFailed");
    if (profilePhotoInputRef.value) {
      profilePhotoInputRef.value.value = "";
    }
    return;
  }

  clearProfilePhotoPreview();
  profilePhotoFile.value = nextFile;
  profilePhotoPreviewUrl.value = URL.createObjectURL(nextFile);
  isProfilePhotoRemoved.value = false;
  profileSaveError.value = "";
};

const toggleSettingsMenu = (event) => {
  suppressTooltip("settings");
  closeAuthMenu();
  isSettingsOpen.value = !isSettingsOpen.value;
  event?.currentTarget?.blur?.();
};

const toggleAuthMenu = (event) => {
  suppressTooltip("login");
  closeSettingsMenu();
  isAuthLanguageMenuOpen.value = false;
  isAuthMenuOpen.value = !isAuthMenuOpen.value;
  event?.currentTarget?.blur?.();
};

const toggleAuthLanguageMenu = () => {
  isAuthLanguageMenuOpen.value = !isAuthLanguageMenuOpen.value;
};

const setSidebarLanguage = (
  nextLocale,
  { closeSettings = false, closeAuth = false } = {},
) => {
  languageStore.setLocale(nextLocale);
  if (closeSettings) {
    closeSettingsMenu();
  }
  if (closeAuth) {
    closeAuthMenu();
  }
};

const handleProfileModalSubmit = async () => {
  if (!props.isAuthenticated || isProfileSaving.value) {
    return;
  }

  isProfileSaving.value = true;
  profileSaveError.value = "";

  try {
    let nextPhotoUrl = String(profileForm.value.photoURL || "").trim();
    if (profilePhotoFile.value) {
      const uploadResponse = await uploadProfilePhotoApi(profilePhotoFile.value);
      const uploadedPhotoUrl = String(uploadResponse?.data?.data?.image_url || "").trim();
      if (!uploadedPhotoUrl) {
        throw new Error("Profile photo upload did not return a photo URL.");
      }
      nextPhotoUrl = uploadedPhotoUrl;
      profileForm.value.photoURL = uploadedPhotoUrl;
    }
    await authStore.updateCurrentProfile({
      first_name: String(profileForm.value.firstName || "").trim(),
      last_name: String(profileForm.value.lastName || "").trim(),
      date_of_birth: String(profileForm.value.dateOfBirth || "").trim(),
      gender: String(profileForm.value.gender || "").trim(),
      photo_url: nextPhotoUrl,
    });
    writeStoredProfileMeta();
    closeProfileModal(true);
  } catch (error) {
    console.error("[sidebar] Profile update failed.", error);
    profileSaveError.value = profilePhotoFile.value
      ? t("auth.profile.photoUploadFailed")
      : t("auth.profile.saveFailed");
  } finally {
    isProfileSaving.value = false;
  }
};

const handleGlobalPointerDown = (event) => {
  const settingsRoot = settingsWrapRef.value;
  const authRoot = authWrapRef.value;
  const historyRoot = sidebarHistoryWrapRef.value;
  const trainingRoot = sidebarTrainingStatusWrapRef.value;
  const clickedInsideSettings = settingsRoot?.contains(event.target);
  const clickedInsideAuth = authRoot?.contains(event.target);
  const clickedInsideHistory = historyRoot?.contains(event.target);
  const clickedInsideTraining = trainingRoot?.contains(event.target);

  if (!clickedInsideSettings) {
    closeSettingsMenu();
  }
  if (!clickedInsideAuth) {
    closeAuthMenu();
  }
  if (!clickedInsideHistory) {
    closeSidebarHistoryInteractions();
  }
  if (!clickedInsideTraining) {
    closeSidebarTrainingStatusInteractions();
  }
};

const handleGlobalKeydown = (event) => {
  if (event.key === "Escape") {
    if (isProfileModalOpen.value) {
      closeProfileModal();
      return;
    }
    closeSettingsMenu();
    closeAuthMenu();
    closeSidebarHistoryInteractions();
    closeSidebarTrainingStatusInteractions();
  }
};

const clearTooltipTimer = () => {
  if (tooltipTimer) {
    clearTimeout(tooltipTimer);
    tooltipTimer = null;
  }
};

const isTooltipEligible = () => navStore.sidebarCollapsed && window.innerWidth > 768;

const isTooltipVisible = (id) => visibleTooltipId.value === id;

const handleTooltipEnter = (id) => {
  if (
    !isTooltipEligible() ||
    tooltipHoldId.value === id ||
    suppressCollapsedTooltipsUntilLeave.value ||
    getGlobalCollapsedTooltipSuppressed()
  ) {
    return;
  }
  clearTooltipTimer();
  visibleTooltipId.value = id;
  tooltipTimer = window.setTimeout(() => {
    if (visibleTooltipId.value === id) {
      visibleTooltipId.value = "";
    }
  }, 2000);
};

const handleTooltipLeave = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  if (tooltipHoldId.value === id) {
    tooltipHoldId.value = "";
  }
  clearTooltipTimer();
};

const handleTooltipBlur = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const suppressTooltip = (id) => {
  tooltipHoldId.value = id;
  suppressCollapsedTooltipsUntilLeave.value = true;
  setGlobalCollapsedTooltipSuppressed(true);
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const handleLoginClick = (event) => {
  if (props.isAuthenticated) {
    toggleAuthMenu(event);
    return;
  }
  suppressTooltip("login");
  event?.currentTarget?.blur?.();
  emit("login");
};

const handleLogoutAction = () => {
  closeAuthMenu();
  emit("login");
};

const clearCollapsedTooltipSuppression = () => {
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  suppressCollapsedTooltipsUntilLeave.value = false;
  setGlobalCollapsedTooltipSuppressed(false);
  clearTooltipTimer();
};

const hideCollapseToggle = () => {
  isCollapseToggleVisible.value = false;
  clearCollapsedTooltipSuppression();
};

const resetCollapseTogglePosition = () => {
  const shell = sidebarShellRef.value;
  if (!shell) {
    collapseToggleTop.value = null;
    return;
  }
  const shellRect = shell.getBoundingClientRect();
  const brandBlock = sidebarBrandBlockRef.value;
  if (brandBlock instanceof HTMLElement) {
    const brandRect = brandBlock.getBoundingClientRect();
    collapseToggleTop.value = brandRect.bottom - shellRect.top;
    return;
  }
  collapseToggleTop.value = shellRect.height / 2;
};

const handleWindowResize = () => {
  resetCollapseTogglePosition();
};

const handleSidebarPointerMove = (event) => {
  if (window.innerWidth <= 768) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideShell =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;
  if (!isInsideShell) {
    isCollapseToggleVisible.value = false;
    return;
  }
  const edgeActivationWidth = 28;
  isCollapseToggleVisible.value = event.clientX >= rect.right - edgeActivationWidth;
};

const handleWindowPointerMove = (event) => {
  if (!getGlobalCollapsedTooltipSuppressed()) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    clearCollapsedTooltipSuppression();
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideSidebar =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;

  if (!isInsideSidebar) {
    clearCollapsedTooltipSuppression();
  }
};

const resetMobileSidebarScrollPosition = () => {
  if (window.innerWidth > 768) {
    return;
  }
  sidebarPanelRef.value?.scrollTo?.({
    left: 0,
    behavior: "auto",
  });
};

const handleCollapseToggleClick = (event) => {
  navStore.toggleSidebarCollapsed();
  isCollapseToggleVisible.value = false;
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  clearTooltipTimer();
  event.currentTarget?.blur?.();
};

// currentSelectedItemId: Computed value derived from reactive state.
const currentSelectedItemId = computed(() => {
  const segment = String(route.path ?? "").split("/")[1] ?? "";
  if (
    segment === "" ||
    segment === "dataset" ||
    segment === "data-list" ||
    segment === "data-form"
  ) {
    return "data";
  }
  if (
    segment === "training" ||
    segment === "model" ||
    segment === "train-model"
  ) {
    return "training";
  }
  if (segment === "get-api" || segment === "model-hosting") {
    return "modelHosting";
  }
  return segment;
});

// handleSelectItem: Helper function used by this component.
const handleSelectItem = (itemId, event) => {
  suppressTooltip(`nav-${itemId}`);
  event?.currentTarget?.blur?.();
  emit("navigate", itemId);
  closeAuthMenu();
  closeSettingsMenu();

  const defaults = {
    data: "/dataset",
    training: "/train-model",
    chat: "/chat",
    modelHosting: "/model-hosting",
  };

  // Clicking the currently active feature tab should reset to its root page.
  if (itemId === currentSelectedItemId.value) {
    const defaultTarget = defaults[itemId] ?? `/${itemId}`;
    if (itemId === "chat") {
      if (isChatHistoryShortcutExpanded.value) {
        isChatHistoryShortcutExpanded.value = false;
        if (route.fullPath !== defaultTarget) {
          router.push(defaultTarget);
        }
        return;
      }
      isChatHistoryShortcutExpanded.value = true;
      if (route.fullPath !== defaultTarget) {
        router.push(defaultTarget);
      }
      return;
    }
    if (
      (itemId === "data" || itemId === "training") &&
      route.path !== defaultTarget
    ) {
      navStore.setPath(itemId, defaultTarget);
    }
    if (route.path !== defaultTarget) {
      router.push(defaultTarget);
      return;
    }
    if (itemId === "chat" && route.fullPath !== defaultTarget) {
      router.push(defaultTarget);
    }
    return;
  }

  const savedPath =
    itemId === "data" || itemId === "training"
      ? navStore.savedPaths[itemId]
      : "";

  const redirectConfig = {
    data: { allowed: ["dataset", "data-list", "data-form"], fallback: "/dataset" },
    training: { allowed: ["training", "model", "train-model"], fallback: "/train-model" },
  };

  const config = redirectConfig[itemId];

  if (config) {
    const saveHead = String(savedPath ?? "").split("/")[1] ?? "";
    const target = config.allowed.includes(saveHead)
      ? savedPath
      : config.fallback;
    router.push(target);
    return;
  }

  if (itemId === "chat") {
    isChatHistoryShortcutExpanded.value = true;
  }

  router.push(defaults[itemId] ?? `/${itemId}`);
};

const handleOpenChatHistory = (event) => {
  suppressTooltip("nav-chat-history");
  event?.currentTarget?.blur?.();
  emit("navigate", "chat");
  closeAuthMenu();
  closeSettingsMenu();
  isChatHistoryShortcutExpanded.value = true;
  if (navStore.sidebarCollapsed) {
    isCollapsedHistoryPopupOpen.value = !isCollapsedHistoryPopupOpen.value;
    if (isCollapsedHistoryPopupOpen.value) {
      void loadSidebarHistory();
    } else {
      closeSidebarHistoryInteractions({ closePopup: false });
    }
    return;
  }
  void loadSidebarHistory();
};

watch(
  () => navStore.sidebarCollapsed,
  () => {
    closeSettingsMenu();
    closeAuthMenu();
    closeSidebarHistoryInteractions();
    closeSidebarTrainingStatusInteractions();
    clearCollapsedTooltipSuppression();
    nextTick(() => {
      resetCollapseTogglePosition();
    });
  },
);

watch(
  currentSelectedItemId,
  (nextItemId, previousItemId) => {
    if (nextItemId === "chat" && previousItemId !== "chat") {
      isChatHistoryShortcutExpanded.value = true;
      if (!navStore.sidebarCollapsed) {
        void loadSidebarHistory();
      }
      return;
    }
    if (nextItemId !== "chat") {
      isChatHistoryShortcutExpanded.value = false;
      closeSidebarHistoryInteractions();
    }

    if (nextItemId === "training" && previousItemId !== "training") {
      void loadSidebarTrainingStatus();
      return;
    }
    if (nextItemId !== "training") {
      closeSidebarTrainingStatusInteractions();
      stopSidebarTrainingStatusPolling();
    }
  },
  { immediate: true },
);

watch(
  [shouldShowChatHistoryShortcut, () => navStore.sidebarCollapsed],
  ([isVisible, isCollapsed]) => {
    if (!isVisible) {
      closeSidebarHistoryInteractions();
      return;
    }
    if (isCollapsed) {
      closeSidebarHistoryInteractions({ closePopup: false });
      return;
    }
    void loadSidebarHistory();
  },
  { immediate: true },
);

watch(
  [shouldShowTrainingStatusShortcut, () => navStore.sidebarCollapsed],
  ([isVisible, isCollapsed]) => {
    if (!isVisible) {
      closeSidebarTrainingStatusInteractions();
      stopSidebarTrainingStatusPolling();
      return;
    }
    startSidebarTrainingStatusPolling();
    if (isCollapsed) {
      closeSidebarTrainingStatusInteractions({ closePopup: false });
      return;
    }
    void loadSidebarTrainingStatus();
  },
  { immediate: true },
);

watch(
  () => route.fullPath,
  () => {
    nextTick(() => {
      resetMobileSidebarScrollPosition();
    });
  },
);

watch(
  () => props.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) {
      return;
    }
    isProfileModalOpen.value = false;
    isProfileEditing.value = false;
    isProfileSaving.value = false;
    profileSaveError.value = "";
  },
);

const loadOrganizations = async () => {
  try {
    const response = await fetchOrganizationsApi();
    const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
    organizations.value = rows
      .map((row) => ({
        id: Number(row?.id || 0),
        name: String(row?.name || "").trim(),
        presetValues: Array.isArray(row?.preset_values)
          ? row.preset_values
            .map((candidate) => String(candidate || "").trim())
            .filter(Boolean)
          : [],
      }))
      .filter((row) => row.id > 0 && row.name);
  } catch (error) {
    console.error("[sidebar] Could not load organizations.", error);
    organizations.value = [];
  }
};

const createOrganizationPresetDraft = (values = []) => {
  const nextValues = Array.isArray(values)
    ? values
      .map((candidate) => String(candidate || "").trim())
      .filter(Boolean)
    : [];

  return nextValues.length > 0 ? nextValues : [""];
};

const normalizePresetValues = (value) => {
  const normalizedValues = [];
  const seenValues = new Set();

  for (const candidate of Array.isArray(value) ? value : []) {
    const normalizedCandidate = String(candidate || "").trim();
    if (!normalizedCandidate) {
      continue;
    }

    const dedupeKey = normalizedCandidate.toLowerCase();
    if (seenValues.has(dedupeKey)) {
      continue;
    }

    seenValues.add(dedupeKey);
    normalizedValues.push(normalizedCandidate);
  }

  return normalizedValues;
};

const buildFloatingSelectMenuStyle = (triggerElement) => {
  const rect = triggerElement?.getBoundingClientRect?.();
  if (!rect) {
    return {
      top: "0px",
      left: "0px",
      width: "0px",
      maxHeight: "320px",
      transform: "none",
    };
  }

  const viewportPadding = 16;
  const preferredMaxHeight = 320;
  const availableBelow = Math.max(160, window.innerHeight - rect.bottom - viewportPadding - 8);
  const availableAbove = Math.max(160, rect.top - viewportPadding - 8);
  const shouldOpenUpward = availableBelow < 220 && availableAbove > availableBelow;
  const safeWidth = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
  const safeLeft = Math.min(
    window.innerWidth - viewportPadding - safeWidth,
    Math.max(viewportPadding, rect.left),
  );

  return {
    top: `${Math.round(shouldOpenUpward ? rect.top - 8 : rect.bottom + 8)}px`,
    left: `${Math.round(safeLeft)}px`,
    width: `${Math.round(safeWidth)}px`,
    maxHeight: `${Math.round(Math.min(preferredMaxHeight, shouldOpenUpward ? availableAbove : availableBelow))}px`,
    transform: shouldOpenUpward ? "translateY(-100%)" : "none",
  };
};

const closeOrganizationPresetMenu = () => {
  isOrganizationPresetMenuOpen.value = false;
};

const applyOrganizationPresetSelection = (organization) => {
  selectedOrganizationPresetId.value = Number(organization?.id || 0);
  organizationPresetDraft.value = createOrganizationPresetDraft(organization?.presetValues);
  organizationPresetError.value = "";
  closeOrganizationPresetMenu();
};

const addOrganizationPresetField = () => {
  organizationPresetDraft.value = [...organizationPresetDraft.value, ""];
};

const removeOrganizationPresetField = (index) => {
  const nextValues = organizationPresetDraft.value.filter((_, rowIndex) => rowIndex !== index);
  organizationPresetDraft.value = nextValues.length > 0 ? nextValues : [""];
};

const toggleOrganizationPresetMenu = (event) => {
  if (organizations.value.length === 0) {
    return;
  }
  isOrganizationPresetMenuOpen.value = !isOrganizationPresetMenuOpen.value;
  if (isOrganizationPresetMenuOpen.value) {
    organizationPresetMenuStyle.value = buildFloatingSelectMenuStyle(event?.currentTarget);
  }
};

const selectOrganizationPresetOrg = (organization) => {
  applyOrganizationPresetSelection(organization);
};

const selectedOrganizationPreset = computed(
  () =>
    organizations.value.find(
      (organization) => Number(organization.id) === Number(selectedOrganizationPresetId.value),
    ) || null,
);

const selectedOrganizationPresetLabel = computed(
  () => selectedOrganizationPreset.value?.name || "",
);

const openOrganizationPresetModal = async () => {
  isAuthMenuOpen.value = false; // close the profile popover menu when modal opens
  if (!isAdmin.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (organizations.value.length === 0) {
    await loadOrganizations();
  }

  if (organizations.value.length === 0) {
    organizationPresetError.value = t("userAccessPage.organizationPresets.noOrganizations");
    isOrganizationPresetModalOpen.value = true;
    return;
  }

  const preferredOrganization =
    organizations.value.find(
      (organization) => Number(organization.id) === Number(selectedOrganizationPresetId.value),
    ) || organizations.value[0];

  applyOrganizationPresetSelection(preferredOrganization);
  isOrganizationPresetModalOpen.value = true;
};

const closeOrganizationPresetModal = () => {
  if (isSavingOrganizationPresets.value) {
    return;
  }

  isOrganizationPresetModalOpen.value = false;
  organizationPresetError.value = "";
  closeOrganizationPresetMenu();
};

const handleSaveOrganizationPresets = async () => {
  if (!isAdmin.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (!selectedOrganizationPresetId.value) {
    organizationPresetError.value = t("auth.organizationRequired");
    return;
  }

  isSavingOrganizationPresets.value = true;
  organizationPresetError.value = "";

  try {
    const presetValues = normalizePresetValues(organizationPresetDraft.value);
    const response = await updateOrganizationPresetsApi(selectedOrganizationPresetId.value, {
      preset_values: presetValues,
    });

    const savedOrganization = {
      id: Number(response?.data?.id || selectedOrganizationPresetId.value),
      name: String(
        response?.data?.name || selectedOrganizationPreset.value?.name || "",
      ).trim(),
      presetValues: Array.isArray(response?.data?.preset_values)
        ? response.data.preset_values
          .map((candidate) => String(candidate || "").trim())
          .filter(Boolean)
        : presetValues,
    };

    organizations.value = organizations.value.map((organization) =>
      Number(organization.id) === Number(savedOrganization.id)
        ? savedOrganization
        : organization,
    );
    applyOrganizationPresetSelection(savedOrganization);
    closeOrganizationPresetModal();
  } catch (error) {
    console.error("[sidebar] Could not update organization presets.", error);
    organizationPresetError.value =
      String(error?.response?.data?.detail || "").trim() ||
      t("userAccessPage.organizationPresets.saveFailed");
  } finally {
    isSavingOrganizationPresets.value = false;
  }
};

onMounted(() => {
  window.addEventListener("pointerdown", handleGlobalPointerDown);
  window.addEventListener("pointermove", handleWindowPointerMove);
  window.addEventListener("keydown", handleGlobalKeydown);
  window.addEventListener("resize", handleWindowResize);
  nextTick(() => {
    resetCollapseTogglePosition();
    resetMobileSidebarScrollPosition();
  });
});

onBeforeUnmount(() => {
  stopSidebarTrainingStatusPolling();
  clearProfilePhotoPreview();
  window.removeEventListener("pointerdown", handleGlobalPointerDown);
  window.removeEventListener("pointermove", handleWindowPointerMove);
  window.removeEventListener("keydown", handleGlobalKeydown);
  window.removeEventListener("resize", handleWindowResize);
  clearTooltipTimer();
});
</script>

<style scoped>
.sidebar-shell {
  height: 100%;
  gap: 10px;
}

.sidebar-panel {
  background: linear-gradient(180deg, var(--shell-bg-start), var(--shell-bg-end));
  box-shadow: 3px 0 12px rgba(15, 23, 42, 0.12);
}

.sidebar-panel {
  flex: 1 1 auto;
  min-height: 0;
  border-radius: 0 25px 25px 0;
  overflow: visible;
}

.sidebar-brand-block {
  flex: 0 0 auto;
  position: relative;
  padding-top: 20px;
  /* padding-bottom: 4px; */
}

.sidebar-brand-content {
  padding-bottom: 2px;
}

.sidebar-brand-title {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  font-size: var(--app-text-lg);
  line-height: 1.22;
  letter-spacing: 0.01em;
  text-wrap: balance;
}

.sidebar-brand-block::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-bottom-controls {
  flex: 0 0 auto;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-settings-wrap {
  z-index: 75;
}

.sidebar-auth-wrap {
  z-index: 75;
}

.sidebar-settings-button {
  outline: none;
}

.sidebar-settings-button:focus-visible {
  color: #ffffff;
}

.sidebar-settings-language-badge {
  display: inline-flex;
  min-width: 1.7rem;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  line-height: 1;
}

.sidebar-settings-language-badge--menu {
  min-width: auto;
  font-size: 1rem;
}

.sidebar-settings-language-text {
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1;
}

.sidebar-settings-menu {
  position: absolute;
  left: 0;
  right: auto;
  bottom: calc(100% + 8px);
  box-sizing: border-box;
  display: flex;
  min-width: 128px;
  flex-direction: column;
  gap: 0.2rem;
  border-radius: 12px;
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: #ffffff;
  padding: 0.38rem;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.1);
  backdrop-filter: none;
}

.sidebar-auth-menu {
  position: absolute;
  left: 0;
  right: auto;
  bottom: calc(100% + 8px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 228px;
  min-width: 228px;
  max-width: calc(100vw - 32px);
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  background: var(--dropdown-bg);
  padding: var(--dropdown-padding);
  box-shadow: var(--dropdown-shadow);
}

.sidebar-auth-menu-header {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 10px 10px;
}

.sidebar-auth-menu-avatar {
  display: inline-flex;
  width: 36px;
  min-width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid rgba(203, 213, 225, 0.96);
  background: #dcfce7;
}

.sidebar-auth-menu-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-auth-menu-avatar-fallback {
  color: #166534;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
}

.sidebar-auth-menu-header-copy {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 3px;
}

.sidebar-auth-menu-header-chevron {
  display: none;
}

.sidebar-auth-menu-divider {
  margin: 2px 16px;
  border-top: 1px solid rgba(226, 232, 240, 0.96);
}

.sidebar-auth-menu-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  padding: var(--dropdown-item-padding);
  border: 0;
  border-radius: var(--dropdown-item-radius);
  background: transparent;
  color: var(--dropdown-item-hover-text);
  text-align: left;
}

.sidebar-auth-menu-item-icon {
  display: inline-flex;
  width: 20px;
  min-width: 20px;
  align-items: center;
  justify-content: center;
  color: #111827;
}

.sidebar-auth-menu-item-icon--flag {
  color: inherit;
}

.sidebar-auth-menu-item-icon :deep(.app-icon) {
  font-size: 1rem;
  stroke-width: 2.3;
}

.sidebar-auth-menu-item-label {
  min-width: 0;
  color: var(--dropdown-item-hover-text);
  font-size: var(--app-control-font-size);
  font-weight: 400;
  line-height: var(--app-control-line-height);
}

.sidebar-auth-menu-name {
  margin: 0;
  color: #0f172a;
  font-size: 0.96rem;
  font-weight: 500;
  line-height: 1.2;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar-auth-menu-email {
  margin: 0;
  color: #64748b;
  font-size: 0.74rem;
  font-weight: 400;
  line-height: 1.25;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar-profile-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 140;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.3);
  backdrop-filter: blur(2px);
}

.sidebar-profile-modal {
  position: relative;
  width: min(460px, calc(100vw - 32px));
  max-height: calc(100vh - 48px);
  overflow: auto;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 22px;
  background: #ffffff;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.18);
}

.sidebar-profile-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 22px 14px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.92);
}

.sidebar-profile-modal-heading {
  min-width: 0;
}

.sidebar-profile-modal-title {
  margin: 0;
  color: #0f172a;
  font-size: 1.22rem;
  font-weight: 600;
  line-height: 1.2;
}

.sidebar-profile-modal-close {
  --app-close-glyph-size: 0.94rem;
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  min-width: 36px;
  height: 36px;
  padding: 0;
  box-sizing: border-box;
  font-size: 0;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  line-height: 0;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.sidebar-profile-modal-close :deep(.app-icon) {
  display: block;
  margin: 0;
  line-height: 1;
}

.sidebar-profile-modal-close:hover,
.sidebar-profile-modal-close:focus-visible {
  background: #f8fafc;
  border-color: rgba(203, 213, 225, 0.96);
  color: #0f172a;
  outline: none;
}

.sidebar-profile-modal-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 22px 22px;
}

.sidebar-profile-modal-summary {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0px 44px 0px;
}

.sidebar-profile-modal-summary--editing {
  flex-direction: row;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  gap: 18px;
  width: fit-content;
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
}

.sidebar-profile-modal-photo-input {
  display: none;
}

.sidebar-profile-modal-avatar {
  display: inline-flex;
  width: 136px;
  min-width: 136px;
  height: 136px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 3px solid rgba(16, 185, 129, 0.18);
  background: #dcfce7;
  box-shadow: 0 0 0 1px rgba(203, 213, 225, 0.72);
}

.sidebar-profile-modal-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-profile-modal-avatar-fallback {
  color: #166534;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.sidebar-profile-modal-edit {
  position: absolute;
  top: 0;
  right: 0;
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  min-width: 40px;
  height: 40px;
  padding: 0;
  box-sizing: border-box;
  font-size: 0;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  line-height: 0;
  transform: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.sidebar-profile-modal-edit :deep(.app-icon) {
  display: block;
  margin: 0;
  line-height: 1;
}

.sidebar-profile-modal-edit:hover,
.sidebar-profile-modal-edit:focus-visible {
  background: #f8fafc;
  border-color: rgba(203, 213, 225, 0.96);
  color: #0f172a;
  outline: none;
}

.sidebar-profile-modal-upload-button {
  display: inline-flex;
  min-width: 96px;
  min-height: 34px;
  padding: 0 12px;
  justify-content: center;
  font-size: 0.82rem;
}

.sidebar-profile-modal-upload-actions {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  padding-top: 0;
  margin-top: 8px;
}

.sidebar-profile-modal-delete-button {
  width: 34px;
  min-width: 34px;
  height: 34px;
  border-radius: 12px;
}

.sidebar-profile-modal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.sidebar-profile-modal-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.sidebar-profile-modal-field--full {
  grid-column: 1 / -1;
}

.sidebar-profile-modal-label {
  color: #475569;
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.35;
}

.sidebar-profile-modal-input,
.sidebar-profile-modal-readonly {
  min-height: 42px;
  padding: 10px 12px;
  border: 1px solid rgba(203, 213, 225, 0.95);
  border-radius: 14px;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.9rem;
  line-height: 1.4;
}

.sidebar-profile-modal-select {
  appearance: none;
}

.sidebar-profile-modal-input:focus {
  outline: none;
  border-color: rgba(16, 185, 129, 0.55);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.sidebar-profile-modal-readonly {
  display: flex;
  align-items: center;
  background: #f8fafc;
  color: #475569;
}

.sidebar-profile-modal-readonly--code {
  font-size: 0.8rem;
  word-break: break-all;
}

.sidebar-profile-modal-error {
  margin: -4px 0 0;
  color: #dc2626;
  font-size: 0.82rem;
  line-height: 1.45;
}

.sidebar-profile-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 2px;
}

.sidebar-auth-menu-item--action {
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar-auth-menu-item--action:hover,
.sidebar-auth-menu-item--action:focus-visible {
  background: var(--dropdown-item-hover-bg);
  outline: none;
}

.sidebar-auth-menu-item--logout {
  margin-top: 0;
}

.sidebar-auth-menu-language-wrap {
  position: relative;
}

.sidebar-auth-menu-item--settings-toggle {
  cursor: pointer;
}

.sidebar-auth-language-chevron {
  display: inline-flex;
  margin-left: auto;
  align-items: center;
  justify-content: center;
  color: #475569;
}

.sidebar-auth-language-chevron :deep(.app-icon) {
  font-size: 0.84rem;
  stroke-width: 2.3;
}

.sidebar-auth-language-popover {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 5;
  display: flex;
  min-width: 128px;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.38rem;
  border: 1px solid rgba(226, 232, 240, 0.95);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.1);
}

.sidebar-language-flags {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
}

.sidebar-language-flag-button {
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  min-width: 48px;
  height: 32px;
  align-items: center;
  justify-content: center;
  gap: 0.28rem;
  padding: 0 0.55rem;
  border: 1px solid rgba(203, 213, 225, 0.92);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;
}

.sidebar-language-flag-button:hover,
.sidebar-language-flag-button:focus-visible {
  border-color: rgba(22, 101, 52, 0.32);
  background: #f8fafc;
  color: #166534;
  outline: none;
}

.sidebar-language-flag-button.is-active {
  border-color: rgba(22, 101, 52, 0.48);
  background: rgba(22, 101, 52, 0.09);
  color: #166534;
  box-shadow: 0 0 0 1px rgba(22, 101, 52, 0.06);
}

.sidebar-language-flag-button--menu {
  width: 100%;
  justify-content: flex-start;
  min-width: 0;
  height: auto;
  min-height: 0;
  gap: 0.45rem;
  padding: 0.5rem 0.62rem;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #334155;
  box-shadow: none;
}

.sidebar-language-flag-button--menu:hover,
.sidebar-language-flag-button--menu:focus-visible {
  background: #f8fafc;
  border-color: transparent;
  color: #166534;
}

.sidebar-language-flag-button--menu.is-active {
  background: rgba(22, 101, 52, 0.09);
  border-color: transparent;
  box-shadow: none;
}

.sidebar-language-flag-emoji {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.88rem;
  line-height: 1;
}

.sidebar-language-flag-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
}

.sidebar-language-flag-button--menu .sidebar-language-flag-label {
  justify-content: flex-start;
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0;
}

.sidebar-nav {
  flex: 1 1 auto;
}

.sidebar-nav-item-group {
  display: flex;
  width: 100%;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.sidebar-nav-button {
  position: relative;
}

.sidebar-nav-button--section-open {
  margin-bottom: 2px;
}

.sidebar-nav-group-chevron {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0.84;
}

.sidebar-nav-group-chevron :deep(.app-icon) {
  font-size: 1rem;
  stroke-width: 2.2;
}

.sidebar-nav-children {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
  padding: 0;
}

.sidebar-nav-child-button {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 42px;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: rgba(255, 255, 255, 0.92);
  text-align: left;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;
}

.sidebar-nav-child-button:hover,
.sidebar-nav-child-button:focus-visible {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  outline: none;
}

.sidebar-nav-child-button.is-active {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: inset 2px 0 0 rgba(255, 255, 255, 0.54);
  color: #ffffff;
}

.sidebar-nav-child-icon {
  display: inline-flex;
  width: 20px;
  min-width: 20px;
  align-items: center;
  justify-content: center;
  opacity: 0.86;
}

.sidebar-nav-child-icon :deep(.app-icon) {
  font-size: 1.05rem;
  stroke-width: 2.15;
}

.sidebar-nav-child-label {
  min-width: 0;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-history-toolbar {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 10px;
  padding-right: 12px;
}

.sidebar-history-toolbar .sidebar-nav-child-button {
  width: auto;
  flex: 1 1 auto;
}

.sidebar-history-toolbar .sidebar-nav-child-button.is-active {
  background: transparent;
  box-shadow: none;
}

.sidebar-history-panel {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.sidebar-history-panel--inline {
  gap: 8px;
  padding: 2px 0 0;
}

.sidebar-history-panel--inline .sidebar-history-panel-divider {
  margin: 0 12px;
}

.sidebar-history-panel--inline .sidebar-history-panel-body {
  box-sizing: border-box;
  padding: 0 10px;
}

.sidebar-history-panel--popup {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 140;
  width: min(276px, calc(100vw - 32px));
  max-height: min(460px, calc(100vh - 88px));
  overflow: hidden;
  border: 1px solid rgba(203, 213, 225, 0.96);
  border-radius: 13px;
  background: #ffffff;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.16);
  padding: 9px 9px 8px;
}

.sidebar-history-panel-header {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.sidebar-history-panel-title {
  min-width: 0;
  margin: 0;
  color: rgba(255, 255, 255, 0.94);
  font-size: 0.94rem;
  font-weight: 600;
  line-height: 1.2;
}

.sidebar-history-panel--popup .sidebar-history-panel-title {
  color: #0f172a;
  font-size: 0.9rem;
}

.sidebar-history-clear-button {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: var(--app-control-radius);
  background: transparent;
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.9rem;
  font-weight: 400;
  line-height: 1.2;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    opacity 0.15s ease;
}

.sidebar-history-clear-button:hover:not(:disabled),
.sidebar-history-clear-button:focus-visible {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.38);
  color: #ffffff;
  outline: none;
}

.sidebar-history-panel--popup .sidebar-history-clear-button {
  border-color: rgba(203, 213, 225, 0.95);
  color: #475569;
  min-height: 28px;
  padding: 0 0.58rem;
  font-size: 0.8rem;
}

.sidebar-history-panel--popup .sidebar-history-clear-button:hover:not(:disabled),
.sidebar-history-panel--popup .sidebar-history-clear-button:focus-visible {
  background: #f8fafc;
  border-color: rgba(148, 163, 184, 0.85);
  color: #0f172a;
}

.sidebar-history-clear-button:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.sidebar-history-clear-button--inline {
  flex: 0 0 auto;
  margin-left: 0;
  min-height: 28px;
  padding: 0 0.58rem;
  font-size: 0.8rem;
  white-space: nowrap;
}

.sidebar-history-panel-divider {
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.sidebar-history-panel--popup .sidebar-history-panel-divider {
  margin-top: 6px;
  border-top-color: rgba(226, 232, 240, 0.96);
}

.sidebar-history-panel-divider--bottom {
  margin-top: 8px;
}

/* .sidebar-history-panel--inline .sidebar-history-panel-divider--bottom {
  margin: 8px 12px 0;
} */

.sidebar-history-panel--popup .sidebar-history-panel-divider--bottom {
  margin: 8px 0 0;
}

.sidebar-history-panel--popup .sidebar-history-panel-body {
  padding-top: 7px;
}

.sidebar-history-panel-body {
  display: flex;
  min-width: 0;
  max-height: 340px;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.sidebar-training-status-toolbar {
  padding-right: 8px;
}

.sidebar-training-status-trigger {
  width: auto;
  flex: 1 1 auto;
  min-height: 35px;
  gap: 7px;
  padding: 5px 9px;
}

.sidebar-training-status-count {
  display: inline-flex;
  min-width: 1.3rem;
  align-items: center;
  justify-content: center;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.35;
}

.sidebar-training-status-count--leading {
  margin-right: 0.1rem;
  background: rgba(255, 255, 255, 0.18);
}

.sidebar-training-status-count-value {
  display: inline-block;
  transform: translateY(1px);
}

.sidebar-training-status-toolbar .sidebar-history-clear-button--inline {
  min-height: 26px;
  padding: 0 0.52rem;
  font-size: 0.76rem;
}

.sidebar-training-status-body {
  box-sizing: border-box;
  padding: 0 0px;
}

.sidebar-training-status-body .sidebar-history-state-text {
  padding-left: 4px;
}

.sidebar-history-panel-body .sidebar-history-state-text {
  padding-left: 4px;
}

.sidebar-training-status-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
}

.sidebar-training-status-card--popup {
  background: #f8fafc;
}

.sidebar-training-status-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sidebar-training-status-title {
  min-width: 0;
  flex: 1 1 auto;
  margin: 0;
  color: rgba(255, 255, 255, 0.96);
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-training-status-card--popup .sidebar-training-status-title {
  color: #0f172a;
}

.sidebar-training-status-circle {
  --progress: 0;
  position: relative;
  flex: 0 0 auto;
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background:
    conic-gradient(
      #22c55e calc(var(--progress) * 1%),
      rgba(255, 255, 255, 0.14) 0
    );
}

.sidebar-training-status-card--popup .sidebar-training-status-circle {
  background:
    conic-gradient(
      #22c55e calc(var(--progress) * 1%),
      rgba(203, 213, 225, 0.88) 0
    );
}

.sidebar-training-status-circle::before {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: inherit;
  background: #3f9553;
}

.sidebar-training-status-card--popup .sidebar-training-status-circle::before {
  background: #ffffff;
}

.sidebar-training-status-circle-inner {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  color: rgba(255, 255, 255, 0.96);
  font-size: 0.47rem;
  font-weight: 700;
  line-height: 1;
}

.sidebar-training-status-card--popup .sidebar-training-status-circle-inner {
  color: #166534;
}

.sidebar-training-status-meta {
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.76rem;
  line-height: 1.4;
}

.sidebar-training-status-card--popup .sidebar-training-status-meta {
  color: #64748b;
}

.sidebar-training-status-more-text {
  margin-top: 2px;
}

.sidebar-history-more-text {
  margin-top: 2px;
}

.sidebar-history-state-text {
  margin: 2px 0 0;
  color: rgba(255, 255, 255, 0.84);
  font-size: 0.82rem;
  line-height: 1.45;
}

.sidebar-history-panel--popup .sidebar-history-state-text {
  color: #475569;
  padding-left: 0;
}

.sidebar-history-state-text--error,
.sidebar-history-panel--popup .sidebar-history-state-text--error {
  color: #dc2626;
}

.sidebar-nav-button :deep(.app-icon) {
  stroke-width: 2;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button--collapsed-active {
  width: 44px;
  min-width: 44px;
  max-width: 44px;
  height: 44px;
  min-height: 44px;
  flex: 0 0 44px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 10px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button {
  width: 44px;
  min-width: 44px;
  max-width: 44px;
  height: 44px;
  min-height: 44px;
  flex: 0 0 44px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 10px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-panel {
  align-items: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-bottom-controls {
  width: 100%;
  align-items: center;
  padding-left: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-wrap,
.sidebar-shell[data-collapsed="true"] .sidebar-auth-wrap {
  justify-content: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-button,
.sidebar-shell[data-collapsed="true"] .sidebar-login-button {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  min-height: 50px;
  padding: 0;
  justify-content: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-block {
  width: 100%;
  padding-left: 0;
  padding-right: 0;
  padding-top: 0;
  padding-bottom: 0;
  min-height: calc(
    var(--app-page-header-min-height) +
    var(--app-page-header-pad-top) +
    var(--app-page-header-pad-bottom) - 19px
  );
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-content {
  min-height: 100%;
  justify-content: center;
  padding-bottom: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav {
  width: 100%;
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-item-group {
  align-items: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-children {
  width: 100%;
  margin-left: 0;
  padding: 0;
  align-items: center;
  border-left: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-history-toolbar {
  justify-content: center;
  padding: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-child-button {
  width: 42px;
  min-width: 42px;
  max-width: 42px;
  height: 42px;
  min-height: 42px;
  flex: 0 0 42px;
  padding: 0;
  justify-content: center;
  border-radius: 12px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-history-panel--popup {
  top: calc(100% + 10px);
  left: 0;
  transform: none;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-menu {
  left: 0;
  right: auto;
  top: auto;
  bottom: calc(100% + 8px);
  transform: none;
  width: 128px;
  min-width: 128px;
  max-width: 128px;
  padding: 0.38rem;
}

.sidebar-shell[data-collapsed="true"] .sidebar-auth-menu {
  left: 0;
  right: auto;
  bottom: calc(100% + 8px);
  width: 216px;
  min-width: 216px;
  max-width: calc(100vw - 32px);
  padding: var(--dropdown-padding);
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-flags {
  gap: 0.35rem;
}

.sidebar-tooltip {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
  border-radius: 12px;
  border: 1px solid rgba(209, 213, 219, 0.9);
  background: #ffffff;
  color: #1f2937;
  font-size: 0.82rem;
  line-height: 1.3;
  padding: 8px 12px;
  white-space: nowrap;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
  z-index: 60;
}

.sidebar-tooltip-bottom {
  left: calc(100% + 12px);
  top: 50%;
  bottom: auto;
  transform: translateY(-50%);
}

.sidebar-tooltip.is-visible {
  opacity: 1;
  transform: translateY(-50%) translateX(0);
}

.sidebar-collapse-toggle {
  position: absolute;
  top: 50%;
  right: -12px;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 999px;
  background: #ffffff;
  color: #166534;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease, color 0.15s ease;
  z-index: 70;
}

.sidebar-collapse-toggle :deep(.app-icon) {
  font-size: 0.92rem;
  stroke-width: 2.55;
}

.sidebar-collapse-toggle.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.sidebar-collapse-toggle:hover,
.sidebar-collapse-toggle:focus-visible {
  color: #14532d;
  outline: none;
}

.sidebar-login-button :deep(.app-icon) {
  font-size: 1.22rem;
  stroke-width: 2.3;
}

.sidebar-auth-avatar {
  display: inline-flex;
  width: 38px;
  min-width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.68);
  background: rgba(255, 255, 255, 0.14);
}

@media (max-width: 768px) {
  .sidebar-nav-group-chevron {
    display: none;
  }

  .sidebar-nav-item-group {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    align-items: stretch;
  }

  .sidebar-nav-children {
    width: 100%;
    margin-left: 0;
    padding: 0;
    align-items: stretch;
    border-left: 0;
  }

  .sidebar-nav-child-button {
    width: 100%;
    min-width: 0;
    min-height: 32px;
    justify-content: center;
    gap: 6px;
    padding: 4px 8px 6px;
    border-radius: 10px;
  }

  .sidebar-nav-child-label {
    font-size: 0.72rem;
  }

  .sidebar-history-panel--popup {
    top: calc(100% + 8px);
    left: 50%;
    width: min(340px, calc(100vw - 24px));
    transform: translateX(-50%);
  }
}

.sidebar-auth-avatar--collapsed {
  width: 38px;
  min-width: 38px;
  height: 38px;
}

.sidebar-auth-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-auth-avatar-fallback {
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
}

.sidebar-auth-copy {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.sidebar-auth-name {
  width: 100%;
  overflow: hidden;
  color: #ffffff;
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-auth-email {
  width: 100%;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.86);
  font-size: 0.74rem;
  font-weight: 400;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-login-button:hover,
.sidebar-login-button:focus-visible {
  outline: none;
}

.sidebar-shell[data-collapsed="true"] .sidebar-login-button:hover,
.sidebar-shell[data-collapsed="true"] .sidebar-login-button:focus-visible {
  color: #f8fafc;
}

@media (max-width: 768px) {
  .sidebar-shell,
  .sidebar-panel,
  .sidebar-bottom-controls {
    height: auto;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
  }

  .sidebar-bottom-controls {
    border-top: 0;
    padding-top: 0;
  }

  .sidebar-brand-block {
    border-bottom: 0;
    padding-bottom: 0;
  }
}
</style>
