<!-- File: src/components/model/IntentMetricsCharts.vue | Purpose: IntentMetricsCharts reusable UI component. -->
<template>
  <section
    v-if="rows.length > 0"
    class="metrics-dashboard mb-4 rounded-none border-0 bg-transparent p-0 shadow-none"
  >
    <header
      v-if="showHeader"
      class="dash-header mb-2.5 flex items-start justify-between gap-3 border-b border-[#e1e9e3] pb-2.5 max-[680px]:flex-col max-[680px]:items-start"
    >
      <div>
        <h4 class="m-0 text-[1.08rem] font-extrabold text-green-800">
          {{ t("modelPage.performanceDashboard") }}
        </h4>
      </div>
      <div class="dash-header-actions inline-flex items-center">
        <button
          type="button"
          class="dashboard-export-zip-btn inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-[#cfdcd4] bg-white px-2.5 text-[0.82rem] font-bold text-green-800 transition-[background-color,border-color,color] duration-150 hover:border-green-800 hover:bg-[#eef7f1] disabled:cursor-wait disabled:opacity-65"
          :disabled="isExportingDashboardZip"
          @click.stop="exportDashboardChartsZip">
          <AppIcon name="file-archive" />
          <span>{{ isExportingDashboardZip ? "Preparing ZIP..." : "Download Graphs ZIP" }}</span>
        </button>
      </div>
    </header>

    <section
      class="kpi-row mb-3.5 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3 max-[1200px]:grid-cols-3 max-[900px]:grid-cols-2 max-[680px]:grid-cols-1"
    >
      <article v-for="card in kpiCards" :key="card.label"
        class="kpi-card group relative z-[1] origin-center cursor-default rounded-xl border border-[#d7e3db] bg-white px-[14px] py-3 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-[transform,box-shadow] duration-150 hover:scale-[1.02] hover:shadow-[0_8px_18px_rgba(15,23,42,0.12)] focus-within:scale-[1.02] focus-within:shadow-[0_8px_18px_rgba(15,23,42,0.12)]"
        :aria-label="`${card.label}: ${card.value}. ${card.hint}`">
        <p class="kpi-label mb-1.5 mt-0 text-[0.74rem] font-semibold tracking-[0.01em] text-[#5b6572]">{{ card.label }}</p>
        <p class="kpi-value m-0 text-[1.35rem] font-bold leading-[1.15] text-slate-900">{{ card.value }}</p>
        <span
          class="kpi-tooltip pointer-events-none absolute left-0 top-[calc(100%+8px)] z-40 min-w-[230px] max-w-[300px] -translate-y-[3px] rounded-lg bg-[rgba(15,23,42,0.94)] px-[9px] py-[7px] text-[0.74rem] leading-[1.35] text-white opacity-0 shadow-[0_6px_14px_rgba(15,23,42,0.25)] transition-[opacity,transform] duration-75 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
          role="tooltip"
        >
          {{ card.hint }}
        </span>
      </article>
    </section>

    <section class="control-panel mb-3.5 rounded-xl border border-[#d7e3db] bg-[#f8fbf9] p-3">
      <div class="controls-grid grid items-start gap-3 [grid-template-columns:minmax(320px,2.35fr)_minmax(170px,1fr)_minmax(160px,0.95fr)_minmax(160px,0.95fr)_minmax(150px,0.9fr)] max-[1200px]:grid-cols-2 max-[680px]:grid-cols-1">
        <div class="control intent-search-control grid min-w-0 grid-rows-[24px_38px] gap-1.5 max-[1200px]:col-span-2 max-[680px]:col-auto">
          <label for="intent-search-input" class="m-0 inline-flex min-h-6 items-center text-[0.77rem] font-semibold text-[#5b6572]">Intent / Search</label>
          <div ref="intentSearchBoxRef" class="intent-search-box relative w-full">
            <span class="intent-search-icon pointer-events-none absolute left-[10px] top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-[17px] leading-none text-slate-500" aria-hidden="true">
              <AppIcon name="search" />
            </span>
            <input
              id="intent-search-input"
              v-model.trim="intentSearchTerm"
              class="h-[38px] w-full rounded-lg border border-[#cfdcd4] bg-white pl-[34px] pr-[34px] text-[0.9rem] text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 focus:border-green-800 focus:shadow-[0_0_0_2px_rgba(22,101,52,0.13)]"
              type="text"
              placeholder="Search or select intent..." autocomplete="off" @focus="openIntentSuggestions"
              @input="handleIntentInput" @keydown.down.prevent="moveIntentSuggestion(1)"
              @keydown.up.prevent="moveIntentSuggestion(-1)" @keydown.enter.prevent="handleIntentEnter"
              @keydown.esc.prevent="closeIntentSuggestions" />
            <button v-if="intentSearchTerm" type="button"
              class="intent-search-clear absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border-none bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear intent search"
              @click="clearIntentSearch">
              <AppIcon name="close" />
            </button>
            <ul
              v-if="showIntentSuggestions && suggestedIntentOptions.length > 0"
              class="intent-suggestion-list absolute left-0 right-0 top-[calc(100%+6px)] z-[15] m-0 max-h-[300px] list-none overflow-y-auto rounded-[10px] border border-[#d7e3db] bg-white p-1.5 shadow-[0_10px_20px_rgba(15,23,42,0.1)]"
              role="listbox">
              <li v-for="(option, index) in suggestedIntentOptions" :key="`intent-suggest-${option.value}`"
                class="intent-suggestion-item flex cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#eaf6ee]"
                :class="{ 'bg-[#eaf6ee]': index === activeIntentSuggestionIndex }" role="option"
                :aria-selected="index === activeIntentSuggestionIndex"
                @mousedown.prevent="applyIntentSuggestion(option.label)">
                <span class="intent-suggestion-label overflow-hidden text-ellipsis whitespace-nowrap text-[0.88rem] text-slate-800">{{ option.label }}</span>
                <span class="intent-suggestion-meta whitespace-nowrap text-[0.76rem] text-slate-500">Class {{ option.value }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="control grid min-w-0 grid-rows-[24px_38px] gap-1.5">
          <label for="metric-trigger" class="metric-label-row m-0 flex min-h-6 items-center justify-between gap-2 text-[0.77rem] font-semibold text-[#5b6572]">
            <span>Metric</span>
            <button
              type="button"
              class="metric-mode-toggle min-h-6 rounded-full border border-[#cfdcd4] bg-white px-2.5 text-[0.72rem] font-semibold leading-none text-slate-600"
              :class="
                isMetricMultiMode
                  ? 'border-green-800 bg-green-800 text-white'
                  : ''
              "
              @click.stop="toggleMetricMultiMode">
              Multiple
            </button>
          </label>
          <div ref="metricDropdownRef" class="metric-select-dropdown relative w-full">
            <div id="metric-trigger"
              class="metric-select-trigger inline-flex h-[38px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#cfdcd4] bg-white px-2.5 py-1 text-[0.9rem] text-slate-900 transition-[border-color,box-shadow] duration-150"
              :class="{
                'border-green-800 shadow-[0_0_0_2px_rgba(22,101,52,0.13)]':
                  isMetricMenuOpen,
              }" role="button"
              tabindex="0" aria-haspopup="listbox" :aria-expanded="isMetricMenuOpen" @click.stop="toggleMetricMenu"
              @keydown.enter.prevent="toggleMetricMenu" @keydown.space.prevent="toggleMetricMenu">
              <div class="metric-chip-list flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto overflow-y-hidden whitespace-nowrap">
                <span v-if="!isMetricMultiMode" class="metric-single-label whitespace-nowrap text-[0.9rem] font-normal text-slate-800">
                  {{ singleMetricLabel }}
                </span>
                <template v-else>
                  <span v-for="metricKey in selectedMetrics" :key="`metric-chip-${metricKey}`"
                    class="metric-chip inline-flex max-w-none flex-none items-center gap-1 rounded-full border border-[#d7e3db] bg-[#f8fbf9] py-[2px] pl-2 pr-1.5 text-slate-800">
                    <span class="metric-chip-label whitespace-nowrap text-[0.76rem]">{{ getMetricLabel(metricKey) }}</span>
                    <button type="button"
                      class="metric-chip-remove inline-flex h-4 w-4 items-center justify-center rounded-full border-none bg-transparent p-0 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
                      :aria-label="`Remove ${getMetricLabel(metricKey)}`"
                      @mousedown.stop.prevent="removeMetric(metricKey)">
                      <AppIcon name="close" class="text-xs leading-none" />
                    </button>
                  </span>
                </template>
              </div>

              <div class="metric-trigger-actions inline-flex flex-none items-center gap-1.5 pt-px">
                <AppIcon name="chevron-down" />
              </div>
            </div>

            <div v-if="isMetricMenuOpen"
              class="metric-select-menu absolute left-0 right-0 top-[calc(100%+6px)] z-[18] rounded-[10px] border border-[#d7e3db] bg-white p-1.5 shadow-[0_10px_20px_rgba(15,23,42,0.1)]"
              role="listbox"
              :aria-multiselectable="isMetricMultiMode ? 'true' : 'false'">
              <button v-for="option in metricOptions" :key="`metric-option-${option.value}`" type="button"
                class="metric-select-option inline-flex w-full items-center justify-between gap-2 rounded-lg border-none bg-transparent px-2.5 py-[7px] text-left text-[0.82rem] text-slate-800 transition-colors hover:bg-[#eaf6ee]"
                :class="{
                  'cursor-not-allowed opacity-50 hover:bg-transparent':
                    isMetricOptionDisabled(option.value),
                  'bg-[#f1f8f4]': isMetricSelected(option.value),
                }"
                :disabled="isMetricOptionDisabled(option.value)" :aria-selected="isMetricSelected(option.value)"
                @mousedown.stop.prevent="toggleMetricOption(option.value)">
                <span>{{ option.label }}</span>
                <AppIcon
                  name="check"
                  class="option-check text-base text-green-800"
                  :class="{ 'opacity-100': isMetricSelected(option.value), 'opacity-0': !isMetricSelected(option.value) }"
                />
              </button>
            </div>
          </div>
        </div>

        <div class="control grid min-w-0 grid-rows-[24px_38px] gap-1.5">
          <label for="sort-trigger" class="m-0 inline-flex min-h-6 items-center text-[0.77rem] font-semibold text-[#5b6572]">Sort</label>
          <div ref="sortDropdownRef" class="filter-select-dropdown relative w-full">
            <button id="sort-trigger" type="button" class="filter-select-trigger"
              :class="[
                'inline-flex h-[38px] w-full items-center justify-between rounded-lg border px-[11px] text-[0.88rem] transition-[border-color,box-shadow] duration-150',
                isSortControlDisabled
                  ? 'cursor-not-allowed border-slate-300 bg-slate-100 text-slate-400 shadow-none'
                  : 'cursor-pointer border-[#cfdcd4] bg-white text-slate-900',
                isSortMenuOpen && !isSortControlDisabled
                  ? 'border-green-800 shadow-[0_0_0_2px_rgba(22,101,52,0.13)]'
                  : '',
              ]" :disabled="isSortControlDisabled"
              aria-haspopup="listbox" :aria-expanded="isSortMenuOpen" @click.stop="toggleSortMenu">
              <span>{{ selectedSortLabel }}</span>
              <AppIcon name="chevron-down" />
            </button>

            <div v-if="isSortMenuOpen"
              class="filter-select-menu absolute left-0 right-0 top-[calc(100%+6px)] z-[18] rounded-[10px] border border-[#d7e3db] bg-white p-1.5 shadow-[0_10px_20px_rgba(15,23,42,0.1)]"
              role="listbox">
              <button v-for="option in sortOptions" :key="`sort-option-${option.value}`" type="button"
                class="filter-select-option inline-flex w-full items-center justify-between gap-2 rounded-lg border-none bg-transparent px-2.5 py-[7px] text-left text-[0.82rem] text-slate-800 transition-colors hover:bg-[#eaf6ee]"
                :class="{ 'bg-[#f1f8f4]': option.value === sortMode }" :aria-selected="option.value === sortMode"
                @mousedown.stop.prevent="selectSortOption(option.value)">
                <span>{{ option.label }}</span>
                <AppIcon
                  name="check"
                  class="option-check text-base text-green-800"
                  :class="{ 'opacity-100': option.value === sortMode, 'opacity-0': option.value !== sortMode }"
                />
              </button>
            </div>
          </div>
        </div>

        <div class="control grid min-w-0 grid-rows-[24px_38px] gap-1.5">
          <label for="focus-trigger" class="m-0 inline-flex min-h-6 items-center text-[0.77rem] font-semibold text-[#5b6572]">Focus</label>
          <div ref="focusDropdownRef" class="filter-select-dropdown relative w-full">
            <button id="focus-trigger" type="button" class="filter-select-trigger"
              :class="[
                'inline-flex h-[38px] w-full items-center justify-between rounded-lg border px-[11px] text-[0.88rem] transition-[border-color,box-shadow] duration-150',
                isFocusControlDisabled
                  ? 'cursor-not-allowed border-slate-300 bg-slate-100 text-slate-400 shadow-none'
                  : 'cursor-pointer border-[#cfdcd4] bg-white text-slate-900',
                isFocusMenuOpen && !isFocusControlDisabled
                  ? 'border-green-800 shadow-[0_0_0_2px_rgba(22,101,52,0.13)]'
                  : '',
              ]" :disabled="isFocusControlDisabled"
              aria-haspopup="listbox" :aria-expanded="isFocusMenuOpen" @click.stop="toggleFocusMenu">
              <span>{{ selectedFocusLabel }}</span>
              <AppIcon name="chevron-down" />
            </button>

            <div v-if="isFocusMenuOpen"
              class="filter-select-menu absolute left-0 right-0 top-[calc(100%+6px)] z-[18] rounded-[10px] border border-[#d7e3db] bg-white p-1.5 shadow-[0_10px_20px_rgba(15,23,42,0.1)]"
              role="listbox">
              <button v-for="option in focusOptions" :key="`focus-option-${option.value}`" type="button"
                class="filter-select-option inline-flex w-full items-center justify-between gap-2 rounded-lg border-none bg-transparent px-2.5 py-[7px] text-left text-[0.82rem] text-slate-800 transition-colors hover:bg-[#eaf6ee]"
                :class="{ 'bg-[#f1f8f4]': option.value === focusMode }" :aria-selected="option.value === focusMode"
                @mousedown.stop.prevent="selectFocusOption(option.value)">
                <span>{{ option.label }}</span>
                <AppIcon
                  name="check"
                  class="option-check text-base text-green-800"
                  :class="{ 'opacity-100': option.value === focusMode, 'opacity-0': option.value !== focusMode }"
                />
              </button>
            </div>
          </div>
        </div>

        <div v-if="!showHeader" class="control control-export grid min-w-0 grid-rows-[24px_38px] gap-1.5">
          <label for="dashboard-export-inline" class="m-0 inline-flex min-h-6 items-center text-[0.77rem] font-semibold text-[#5b6572]">Export</label>
          <button id="dashboard-export-inline" type="button"
            class="dashboard-export-zip-btn inline-control-btn inline-flex h-[38px] w-full min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#cfdcd4] bg-white px-2.5 text-[0.82rem] font-bold text-green-800 transition-[background-color,border-color,color] duration-150 hover:border-green-800 hover:bg-[#eef7f1] disabled:cursor-wait disabled:opacity-65"
            :disabled="isExportingDashboardZip" @click.stop="exportDashboardChartsZip">
            <AppIcon name="file-archive" />
            <span>{{ isExportingDashboardZip ? "Preparing ZIP..." : "Download ZIP" }}</span>
          </button>
        </div>

      </div>
    </section>

    <section class="distribution-grid grid items-stretch gap-3 grid-cols-2 max-[900px]:grid-cols-1">
      <article class="chart-card primary-chart-card col-span-full overflow-visible rounded-xl border border-[#d7e3db] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
        <div class="chart-card-header flex flex-col gap-1.5 border-b border-[#e7eee9] bg-[#f8fbf9] px-[14px] pb-2 pt-[11px]">
          <div class="chart-card-title-row flex items-center justify-between gap-2">
            <h5 class="m-0 text-[0.93rem] font-semibold text-green-900">{{ distributionTitle }}</h5>
            <button
              type="button"
              class="chart-export-button relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfdcd4] bg-white text-green-800 transition-[background-color,border-color,color] duration-150 hover:border-green-800 hover:bg-[#eef7f1]"
              aria-label="Export intent distribution chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('primary')">
              <AppIcon name="export" />
            </button>
          </div>
          <div v-if="showMetricLegend" class="metric-series-legend flex flex-wrap gap-2.5">
            <span v-for="item in metricLegendItems" :key="`metric-legend-${item.key}`"
              class="metric-series-item inline-flex items-center gap-[5px] text-[0.75rem] text-slate-700">
              <span class="metric-series-dot inline-block h-2 w-2 rounded-full" :style="{ backgroundColor: item.color }"></span>
              <span>{{ item.label }}</span>
            </span>
          </div>
        </div>
        <div class="chart-wrapper relative min-h-0 overflow-x-auto overflow-y-visible px-2.5 pb-2 pt-2">
          <svg ref="primaryChartSvgRef" class="metrics-chart-svg"
            :viewBox="`0 0 ${primaryChart.width} ${primaryChart.height}`" :style="primaryChartSvgStyle"
            :preserveAspectRatio="isMultiMetricMode ? 'xMinYMin meet' : 'xMidYMid meet'" role="img"
            :aria-label="`${distributionTitle} chart`">
            <g v-for="grid in primaryChart.yTicks" :key="`primary-grid-${grid.ratio}`">
              <line :x1="primaryChart.paddingLeft" :x2="primaryChart.width - primaryChart.paddingRight" :y1="grid.y"
                :y2="grid.y" class="chart-gridline stroke-[#e8efea] [stroke-width:1]" />
              <text :x="6" :y="grid.y + 3" class="chart-y-tick fill-slate-500 text-[9px]">{{ grid.label }}</text>
            </g>

            <line :x1="primaryChart.paddingLeft" :x2="primaryChart.width - primaryChart.paddingRight"
              :y1="primaryChart.plotBottom" :y2="primaryChart.plotBottom" class="chart-axis stroke-[#8ea292] [stroke-width:1]" />

            <g v-for="bar in primaryChart.bars" :key="`primary-${bar.classId}-${bar.metricKey}`">
              <rect
                v-if="bar.hitHeight > bar.height"
                :x="bar.x"
                :y="bar.hitY"
                :width="bar.width"
                :height="bar.hitHeight"
                fill="transparent"
                rx="3"
                @mouseenter="setHoveredBarInfo(bar.tooltip, $event)"
                @mousemove="moveHoveredBarInfo($event)"
                @mouseleave="clearHoveredBarInfo"
              />
              <rect :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height"
                class="chart-bar cursor-pointer transition-opacity duration-200 hover:opacity-[0.82]"
                :style="{ fill: bar.fill }" rx="3" @mouseenter="setHoveredBarInfo(bar.tooltip, $event)"
                @mousemove="moveHoveredBarInfo($event)" @mouseleave="clearHoveredBarInfo"></rect>
            </g>

            <g v-for="tick in primaryChart.ticks" :key="`primary-tick-${tick.index}`">
              <text :x="tick.x" :y="primaryChart.height - 10"
                :class="[
                  'chart-tick fill-slate-600 [text-anchor:middle] text-[10px]',
                  { 'text-[8px]': tick.small },
                ]">
                {{ tick.label }}
              </text>
            </g>
          </svg>
          <div
            v-if="hoveredBarInfo"
            class="chart-hover-popup pointer-events-none fixed z-[5] whitespace-pre-line rounded-lg bg-[rgba(15,23,42,0.92)] px-2 py-[5px] text-[0.72rem] leading-[1.25] text-white shadow-[0_4px_10px_rgba(15,23,42,0.2)] [transform:translate(-50%,-120%)]"
            :style="{ left: `${hoveredBarInfoX}px`, top: `${hoveredBarInfoY}px` }">
            {{ hoveredBarInfo }}
          </div>
        </div>
      </article>

      <article
        v-if="showSecondaryCharts"
        class="chart-card overflow-visible rounded-xl border border-[#d7e3db] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
      >
        <div class="chart-card-header flex flex-col gap-1.5 border-b border-[#e7eee9] bg-[#f8fbf9] px-[14px] pb-2 pt-[11px]">
          <div class="chart-card-title-row flex items-center justify-between gap-2">
            <h5 class="m-0 text-[0.93rem] font-semibold text-green-900">{{ bubbleTitle }}</h5>
            <button
              type="button"
              class="chart-export-button relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfdcd4] bg-white text-green-800 transition-[background-color,border-color,color] duration-150 hover:border-green-800 hover:bg-[#eef7f1]"
              aria-label="Export support vs metric chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('bubble')">
              <AppIcon name="export" />
            </button>
          </div>
        </div>
        <div class="chart-wrapper relative min-h-0 overflow-x-auto overflow-y-visible px-2.5 pb-2 pt-2">
          <svg ref="bubbleChartSvgRef" class="metrics-chart-svg bubble-chart-svg block min-w-[560px]"
            :viewBox="`0 0 ${bubbleChart.width} ${bubbleChart.height}`" :style="bubbleChartSvgStyle" role="img"
            :aria-label="`${bubbleTitle} chart`">
            <g v-for="tick in bubbleChart.xTicks" :key="`bubble-x-grid-${tick.ratio}`">
              <line :x1="tick.x" :x2="tick.x" :y1="bubbleChart.paddingTop" :y2="bubbleChart.plotBottom"
                class="chart-gridline chart-gridline-vertical stroke-[#e8efea] [stroke-dasharray:3_3] [stroke-width:1]" />
              <text :x="tick.x" :y="bubbleChart.height - 10" class="chart-tick fill-slate-600 [text-anchor:middle] text-[10px]">
                {{ tick.label }}
              </text>
            </g>

            <g v-for="tick in bubbleChart.yTicks" :key="`bubble-y-grid-${tick.ratio}`">
              <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.width - bubbleChart.paddingRight" :y1="tick.y"
                :y2="tick.y" class="chart-gridline stroke-[#e8efea] [stroke-width:1]" />
              <text :x="6" :y="tick.y + 3" class="chart-y-tick fill-slate-500 text-[9px]">{{ tick.label }}</text>
            </g>

            <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.width - bubbleChart.paddingRight"
              :y1="bubbleChart.plotBottom" :y2="bubbleChart.plotBottom" class="chart-axis stroke-[#8ea292] [stroke-width:1]" />

            <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.paddingLeft" :y1="bubbleChart.paddingTop"
              :y2="bubbleChart.plotBottom" class="chart-axis stroke-[#8ea292] [stroke-width:1]" />

            <g v-for="point in bubbleChart.points" :key="`bubble-point-${point.classId}`">
              <circle :cx="point.x" :cy="point.y" :r="point.radius"
                class="bubble-point cursor-pointer stroke-white opacity-[0.85] transition-[transform,opacity] duration-100 [stroke-width:1] [transform-box:fill-box] hover:scale-125 hover:opacity-100"
                :style="{ fill: point.fill }"
                @mouseenter="setHoveredBarInfo(point.tooltip, $event)" @mousemove="moveHoveredBarInfo($event)"
                @mouseleave="clearHoveredBarInfo" />
            </g>
          </svg>
          <div
            v-if="hoveredBarInfo"
            class="chart-hover-popup pointer-events-none fixed z-[5] whitespace-pre-line rounded-lg bg-[rgba(15,23,42,0.92)] px-2 py-[5px] text-[0.72rem] leading-[1.25] text-white shadow-[0_4px_10px_rgba(15,23,42,0.2)] [transform:translate(-50%,-120%)]"
            :style="{ left: `${hoveredBarInfoX}px`, top: `${hoveredBarInfoY}px` }">
            {{ hoveredBarInfo }}
          </div>
        </div>
      </article>

      <article
        v-if="showQualityChart"
        class="chart-card quality-distribution-card overflow-visible rounded-xl border border-[#d7e3db] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
      >
        <div class="chart-card-header flex flex-col gap-1.5 border-b border-[#e7eee9] bg-[#f8fbf9] px-[14px] pb-2 pt-[11px]">
          <div class="chart-card-title-row flex items-center justify-between gap-2">
            <h5 class="m-0 text-[0.93rem] font-semibold text-green-900">{{ qualityTitle }}</h5>
            <button
              type="button"
              class="chart-export-button relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#cfdcd4] bg-white text-green-800 transition-[background-color,border-color,color] duration-150 hover:border-green-800 hover:bg-[#eef7f1]"
              aria-label="Export quality distribution chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('quality')">
              <AppIcon name="export" />
            </button>
          </div>
        </div>
        <div class="quality-wrap p-3">
          <div class="quality-pie-layout flex flex-col items-center gap-2.5 max-[900px]:items-start">
            <div class="quality-pie-frame relative h-[200px] w-[200px]">
              <svg ref="qualityChartSvgRef" class="quality-pie-chart block h-full w-full" viewBox="0 0 200 200" role="img"
                :aria-label="`${qualityTitle} pie chart`">
                <template v-if="qualityPieSegments.length > 0">
                  <g v-for="segment in qualityPieSegments" :key="`pie-segment-${segment.key}`">
                    <circle v-if="segment.fullCircle"
                      class="quality-pie-segment origin-center cursor-pointer transition-[transform,opacity,filter] duration-150 [transform-box:fill-box] hover:scale-105 hover:opacity-100 hover:brightness-105"
                      cx="100" cy="100" r="88"
                      :fill="segment.color" :style="segment.style"
                      @mouseenter="setHoveredQualityInfo(segment.tooltip, $event)"
                      @mousemove="moveHoveredQualityInfo($event)" @mouseleave="clearHoveredQualityInfo"></circle>
                    <path
                      v-else
                      class="quality-pie-segment origin-center cursor-pointer transition-[transform,opacity,filter] duration-150 [transform-box:fill-box] hover:scale-105 hover:opacity-100 hover:brightness-105"
                      :d="segment.d" :fill="segment.color" :style="segment.style"
                      stroke="#ffffff" stroke-width="1.2" @mouseenter="setHoveredQualityInfo(segment.tooltip, $event)"
                      @mousemove="moveHoveredQualityInfo($event)" @mouseleave="clearHoveredQualityInfo"></path>
                  </g>
                </template>
                <circle v-else cx="100" cy="100" r="88" fill="#e5e7eb"></circle>
              </svg>
              <div v-if="hoveredQualityInfo"
                class="quality-hover-popup pointer-events-none fixed z-[5] whitespace-nowrap rounded-lg bg-[rgba(15,23,42,0.92)] px-2 py-[5px] text-[0.72rem] leading-[1.25] text-white shadow-[0_4px_10px_rgba(15,23,42,0.2)] [transform:translate(-50%,-120%)]"
                :style="{ left: `${hoveredQualityInfoX}px`, top: `${hoveredQualityInfoY}px` }">
                {{ hoveredQualityInfo }}
              </div>
            </div>

            <div class="quality-legend flex w-full flex-nowrap items-center justify-center gap-3 overflow-x-auto whitespace-nowrap pb-0.5 max-[900px]:justify-start">
              <div v-for="band in qualityLegendBands" :key="`legend-${band.key}`"
                class="quality-legend-item flex flex-none items-center gap-[5px] text-[0.75rem] text-slate-700">
                <span class="quality-dot inline-block h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: qualityBandColors[band.key] }"></span>
                <span>{{ band.label }} ({{ band.count }}, {{ band.share.toFixed(1) }}%)</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { downloadBlob } from "../../composables/fileDownload";
import { useClickOutside } from "../../composables/useClickOutside";
import { createStoredZipBlob } from "../../composables/zipBlob";
import AppIcon from "../ui/AppIcon.vue";

/*
 * Purpose: Render interactive performance dashboard charts and metric controls.
 * Used by: src/views/Model.vue (Performance Dashboard section).
 * Created for: Provide readable metric visualization for many intent classes.
 */
const props = defineProps({
  rows: {
    type: Array,
    default: () => [],
  },
  overview: {
    type: Object,
    default: () => ({}),
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
});
const { t } = useI18n();

// intentSearchTerm: Reactive state bound to template behavior.
const intentSearchTerm = ref("");
// appliedIntentQuery: Reactive state bound to template behavior.
const appliedIntentQuery = ref("");
// intentSearchBoxRef: Reactive state bound to template behavior.
const intentSearchBoxRef = ref(null);
// primaryChartSvgRef: Reactive state bound to template behavior.
const primaryChartSvgRef = ref(null);
// bubbleChartSvgRef: Reactive state bound to template behavior.
const bubbleChartSvgRef = ref(null);
// qualityChartSvgRef: Reactive state bound to template behavior.
const qualityChartSvgRef = ref(null);
// metricDropdownRef: Reactive state bound to template behavior.
const metricDropdownRef = ref(null);
// sortDropdownRef: Reactive state bound to template behavior.
const sortDropdownRef = ref(null);
// focusDropdownRef: Reactive state bound to template behavior.
const focusDropdownRef = ref(null);
// showIntentSuggestions: Reactive state bound to template behavior.
const showIntentSuggestions = ref(false);
// isMetricMenuOpen: Reactive state bound to template behavior.
const isMetricMenuOpen = ref(false);
// isMetricMultiMode: Reactive state bound to template behavior.
const isMetricMultiMode = ref(false);
// isSortMenuOpen: Reactive state bound to template behavior.
const isSortMenuOpen = ref(false);
// isFocusMenuOpen: Reactive state bound to template behavior.
const isFocusMenuOpen = ref(false);
// activeIntentSuggestionIndex: Reactive state bound to template behavior.
const activeIntentSuggestionIndex = ref(-1);
// selectedMetrics: Reactive state bound to template behavior.
const selectedMetrics = ref(["f1"]);
// sortMode: Reactive state bound to template behavior.
const sortMode = ref("class");
// focusMode: Reactive state bound to template behavior.
const focusMode = ref("all");
// hoveredQualityInfo: Reactive state bound to template behavior.
const hoveredQualityInfo = ref("");
// hoveredQualityInfoX: Reactive state bound to template behavior.
const hoveredQualityInfoX = ref(100);
// hoveredQualityInfoY: Reactive state bound to template behavior.
const hoveredQualityInfoY = ref(18);
// hoveredBarInfo: Reactive state bound to template behavior.
const hoveredBarInfo = ref("");
// hoveredBarInfoX: Reactive state bound to template behavior.
const hoveredBarInfoX = ref(120);
// hoveredBarInfoY: Reactive state bound to template behavior.
const hoveredBarInfoY = ref(30);
// CHART_EXPORT_SCALE: Local value/helper used by this component.
const CHART_EXPORT_SCALE = 3;
// isExportingDashboardZip: Reactive state bound to template behavior.
const isExportingDashboardZip = ref(false);

// METRIC_OPTIONS: Constant options/config data for this component.
const METRIC_OPTIONS = ["f1", "precision", "recall", "support"];
// METRIC_LABELS: Constant options/config data for this component.
const METRIC_LABELS = {
  f1: "F1-Score",
  precision: "Precision",
  recall: "Recall",
  support: "Support",
};
// metricOptions: Helper function used by this component.
const metricOptions = METRIC_OPTIONS.map((value) => ({
  value,
  label: METRIC_LABELS[value],
}));
// sortOptions: Constant options/config data for this component.
const sortOptions = [
  { value: "class", label: "Class ID" },
  { value: "value_desc", label: "High to low" },
  { value: "value_asc", label: "Low to high" },
];
// focusOptions: Constant options/config data for this component.
const focusOptions = [
  { value: "all", label: "All intents" },
  { value: "top_20", label: "Top 20" },
  { value: "bottom_20", label: "Bottom 20" },
];

// INTENT_DISTRIBUTION_METRIC_COLORS: Constant options/config data for this component.
const INTENT_DISTRIBUTION_METRIC_COLORS = {
  f1: "#166534",
  precision: "#2f9160",
  recall: "#4fa772",
  support: "#c7962b",
};

// getMetricLabel: Helper function used by this component.
const getMetricLabel = (metricKey) => METRIC_LABELS[metricKey] || "F1-Score";
// singleMetricLabel: Computed value derived from reactive state.
const singleMetricLabel = computed(() => getMetricLabel(selectedMetrics.value[0] || "f1"));

// normalizeSelectedMetrics: Helper function used by this component.
const normalizeSelectedMetrics = () => {
  const sanitized = Array.isArray(selectedMetrics.value)
    ? selectedMetrics.value.filter((metricKey) => METRIC_OPTIONS.includes(metricKey))
    : [];
  selectedMetrics.value = sanitized.length > 0 ? sanitized : ["f1"];
};

normalizeSelectedMetrics();

// isMetricSelected: Helper function used by this component.
const isMetricSelected = (metricKey) =>
  Array.isArray(selectedMetrics.value) && selectedMetrics.value.includes(metricKey);

// isMetricOptionDisabled: Helper function used by this component.
const isMetricOptionDisabled = (metricKey) =>
  Boolean(isMetricMultiMode.value && String(metricKey || "") === "support");

// isSortControlDisabled: Computed value derived from reactive state.
const isSortControlDisabled = computed(() => isMetricMultiMode.value);

// isFocusControlDisabled: Computed value derived from reactive state.
const isFocusControlDisabled = computed(() => {
  if (isMetricMultiMode.value) {
    return true;
  }
  const selected = Array.isArray(selectedMetrics.value) ? selectedMetrics.value : [];
  return selected.length === 1 && selected[0] === "support";
});

// normalizeSortAndFocusModes: Helper function used by this component.
const normalizeSortAndFocusModes = () => {
  if (isSortControlDisabled.value) {
    sortMode.value = "class";
    closeSortMenu();
  }
  if (isFocusControlDisabled.value) {
    focusMode.value = "all";
    closeFocusMenu();
  }
};

// toggleMetricMenu: Helper function used by this component.
const toggleMetricMenu = () => {
  isMetricMenuOpen.value = !isMetricMenuOpen.value;
  if (isMetricMenuOpen.value) {
    isSortMenuOpen.value = false;
    isFocusMenuOpen.value = false;
    closeIntentSuggestions();
  }
};

// closeMetricMenu: Helper function used by this component.
const closeMetricMenu = () => {
  isMetricMenuOpen.value = false;
};

// toggleMetricMultiMode: Helper function used by this component.
const toggleMetricMultiMode = () => {
  isMetricMultiMode.value = !isMetricMultiMode.value;
  if (isMetricMultiMode.value && selectedMetrics.value.includes("support")) {
    selectedMetrics.value = selectedMetrics.value.filter((key) => key !== "support");
    if (selectedMetrics.value.length === 0) {
      selectedMetrics.value = ["f1"];
    }
  }
  if (!isMetricMultiMode.value && selectedMetrics.value.length > 1) {
    selectedMetrics.value = [selectedMetrics.value[0]];
  }
  normalizeSelectedMetrics();
  normalizeSortAndFocusModes();
};

// toggleMetricOption: Helper function used by this component.
const toggleMetricOption = (metricKey) => {
  if (!METRIC_OPTIONS.includes(metricKey)) {
    return;
  }
  if (isMetricOptionDisabled(metricKey)) {
    return;
  }

  if (!isMetricMultiMode.value) {
    selectedMetrics.value = [metricKey];
    normalizeSelectedMetrics();
    normalizeSortAndFocusModes();
    closeMetricMenu();
    return;
  }

  const next = Array.isArray(selectedMetrics.value) ? [...selectedMetrics.value] : [];
  const currentIndex = next.indexOf(metricKey);

  if (currentIndex >= 0) {
    if (next.length === 1) {
      return;
    }
    next.splice(currentIndex, 1);
  } else {
    next.push(metricKey);
  }

  selectedMetrics.value = next;
  normalizeSelectedMetrics();
  normalizeSortAndFocusModes();
};

// removeMetric: Helper function used by this component.
const removeMetric = (metricKey) => {
  if (!isMetricMultiMode.value) {
    return;
  }
  if (!isMetricSelected(metricKey)) {
    return;
  }
  if (selectedMetrics.value.length <= 1) {
    return;
  }
  selectedMetrics.value = selectedMetrics.value.filter((key) => key !== metricKey);
  normalizeSelectedMetrics();
  normalizeSortAndFocusModes();
};

// selectedSortLabel: Computed value derived from reactive state.
const selectedSortLabel = computed(() => {
  const matched = sortOptions.find((option) => option.value === sortMode.value);
  return matched?.label || "Class ID";
});

// toggleSortMenu: Helper function used by this component.
const toggleSortMenu = () => {
  if (isSortControlDisabled.value) {
    closeSortMenu();
    return;
  }
  isSortMenuOpen.value = !isSortMenuOpen.value;
  if (isSortMenuOpen.value) {
    isMetricMenuOpen.value = false;
    isFocusMenuOpen.value = false;
    closeIntentSuggestions();
  }
};

// closeSortMenu: Helper function used by this component.
const closeSortMenu = () => {
  isSortMenuOpen.value = false;
};

// selectSortOption: Helper function used by this component.
const selectSortOption = (value) => {
  if (isSortControlDisabled.value) {
    closeSortMenu();
    return;
  }
  sortMode.value = String(value || "class");
  closeSortMenu();
};

// selectedFocusLabel: Computed value derived from reactive state.
const selectedFocusLabel = computed(() => {
  const matched = focusOptions.find((option) => option.value === focusMode.value);
  return matched?.label || "All intents";
});

// toggleFocusMenu: Helper function used by this component.
const toggleFocusMenu = () => {
  if (isFocusControlDisabled.value) {
    closeFocusMenu();
    return;
  }
  isFocusMenuOpen.value = !isFocusMenuOpen.value;
  if (isFocusMenuOpen.value) {
    isMetricMenuOpen.value = false;
    isSortMenuOpen.value = false;
    closeIntentSuggestions();
  }
};

// closeFocusMenu: Helper function used by this component.
const closeFocusMenu = () => {
  isFocusMenuOpen.value = false;
};

// selectFocusOption: Helper function used by this component.
const selectFocusOption = (value) => {
  if (isFocusControlDisabled.value) {
    closeFocusMenu();
    return;
  }
  focusMode.value = String(value || "all");
  closeFocusMenu();
};

// getChartSvgElement: Helper function used by this component.
const getChartSvgElement = (chartKey) => {
  if (chartKey === "primary") {
    return primaryChartSvgRef.value;
  }
  if (chartKey === "bubble") {
    return bubbleChartSvgRef.value;
  }
  if (chartKey === "quality") {
    return qualityChartSvgRef.value;
  }
  return null;
};

// getChartCardElement: Helper function used by this component.
const getChartCardElement = (chartKey) => {
  const svgElement = getChartSvgElement(chartKey);
  if (!(svgElement instanceof SVGElement)) {
    return null;
  }
  return svgElement.closest(".chart-card");
};

// getChartFileBaseName: Helper function used by this component.
const getChartFileBaseName = (chartKey) => {
  if (chartKey === "bubble") {
    return "support-vs-metric-chart";
  }
  if (chartKey === "quality") {
    return "quality-distribution-chart";
  }
  return "intent-distribution-chart";
};

// cloneElementWithInlineStyles: Helper function used by this component.
const cloneElementWithInlineStyles = (sourceElement) => {
  if (!(sourceElement instanceof Element)) {
    return null;
  }

  const clonedRoot = sourceElement.cloneNode(true);
  const originalNodes = [sourceElement, ...sourceElement.querySelectorAll("*")];
  const clonedNodes = [clonedRoot, ...clonedRoot.querySelectorAll("*")];

  originalNodes.forEach((node, index) => {
    const target = clonedNodes[index];
    if (!target) {
      return;
    }
    try {
      const computedStyle = window.getComputedStyle(node);
      const styleText = Array.from(computedStyle)
        .map((propertyName) => `${propertyName}:${computedStyle.getPropertyValue(propertyName)};`)
        .join("");
      target.setAttribute("style", styleText);
    } catch (error) {
      console.warn("Unable to inline computed style for node during chart export:", error);
    }
  });

  return clonedRoot;
};

// SVG_EXPORT_STYLE_PROPERTIES: Constant options/config data for this component.
const SVG_EXPORT_STYLE_PROPERTIES = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-opacity",
  "stroke-width",
  "stroke-dasharray",
  "stroke-linecap",
  "stroke-linejoin",
  "opacity",
  "font-size",
  "font-family",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
];

// cloneSvgWithInlineStyles: Helper function used by this component.
const cloneSvgWithInlineStyles = (sourceSvg) => {
  if (!(sourceSvg instanceof SVGElement)) {
    return null;
  }

  const cloneSvg = sourceSvg.cloneNode(true);
  const sourceNodes = [sourceSvg, ...sourceSvg.querySelectorAll("*")];
  const cloneNodes = [cloneSvg, ...cloneSvg.querySelectorAll("*")];

  sourceNodes.forEach((sourceNode, index) => {
    const targetNode = cloneNodes[index];
    if (!targetNode) {
      return;
    }
    try {
      const computedStyle = window.getComputedStyle(sourceNode);
      const inlineStyle = SVG_EXPORT_STYLE_PROPERTIES
        .map((property) => `${property}:${computedStyle.getPropertyValue(property)}`)
        .join(";");
      if (!inlineStyle) {
        return;
      }
      const existingStyle = targetNode.getAttribute("style");
      targetNode.setAttribute("style", existingStyle ? `${existingStyle};${inlineStyle}` : inlineStyle);
    } catch (error) {
      console.warn("Unable to inline SVG style during chart export:", error);
    }
  });

  cloneSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return cloneSvg;
};

// renderSvgUrlToPngBlob: Async helper function used by this component.
const renderSvgUrlToPngBlob = async (svgUrl, width, height) => {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to render chart image."));
    img.src = svgUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = width * CHART_EXPORT_SCALE;
  canvas.height = height * CHART_EXPORT_SCALE;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas context is unavailable.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(CHART_EXPORT_SCALE, CHART_EXPORT_SCALE);
  context.drawImage(image, 0, 0, width, height);

  const imageBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.95));
  if (!imageBlob) {
    throw new Error("Failed to create exported image.");
  }

  return imageBlob;
};

// buildSvgBlobUrl: Helper function used by this component.
const buildSvgBlobUrl = (svgElement, width, height) => {
  const serializer = new XMLSerializer();
  const svgText = serializer.serializeToString(svgElement);
  const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);
  return { svgUrl, width, height };
};

// SVG_NS: Local state/helper used by this component.
const SVG_NS = "http://www.w3.org/2000/svg";

// createSvgElement: Helper function used by this component.
const createSvgElement = (name) => document.createElementNS(SVG_NS, name);

// appendSvgText: Local value/helper used by this component.
const appendSvgText = (
  parent,
  {
    x = 0,
    y = 0,
    text = "",
    fontSize = 12,
    fontWeight = "500",
    fill = "#0f172a",
    textAnchor = "start",
  }
) => {
  const textNode = createSvgElement("text");
  textNode.setAttribute("x", String(x));
  textNode.setAttribute("y", String(y));
  textNode.setAttribute("fill", fill);
  textNode.setAttribute("font-size", String(fontSize));
  textNode.setAttribute("font-weight", String(fontWeight));
  textNode.setAttribute(
    "font-family",
    "'Google Sans','Noto Sans Khmer','Khmer OS Siemreap','NotoSans_Regular','mef1','Arial',sans-serif",
  );
  textNode.setAttribute("text-anchor", String(textAnchor));
  textNode.textContent = String(text || "");
  parent.appendChild(textNode);
  return textNode;
};

// clampText: Helper function used by this component.
const clampText = (value, maxLength = 56) => {
  const text = String(value || "");
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 1)}…`;
};

// buildBubbleCardSnapshot: Helper function used by this component.
const buildBubbleCardSnapshot = () => {
  const bubbleSvg = bubbleChartSvgRef.value;
  if (!(bubbleSvg instanceof SVGElement)) {
    return null;
  }

  const clonedSvg = cloneSvgWithInlineStyles(bubbleSvg);
  if (!(clonedSvg instanceof SVGElement)) {
    return null;
  }

  const viewBox = bubbleSvg.viewBox?.baseVal;
  const chartWidth = Math.max(1, Math.round(viewBox?.width || bubbleSvg.clientWidth || 560));
  const chartHeight = Math.max(1, Math.round(viewBox?.height || bubbleSvg.clientHeight || 280));
  clonedSvg.setAttribute("width", String(chartWidth));
  clonedSvg.setAttribute("height", String(chartHeight));

  const padX = 14;
  const padY = 10;
  const headerHeight = 52;
  const chartTop = padY + headerHeight + 8;
  const infoTop = chartTop + chartHeight + 8;
  const infoHeight = 104;

  const width = chartWidth + padX * 2;
  const height = infoTop + infoHeight + 12;

  const root = createSvgElement("svg");
  root.setAttribute("xmlns", SVG_NS);
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  root.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const card = createSvgElement("rect");
  card.setAttribute("x", "0.5");
  card.setAttribute("y", "0.5");
  card.setAttribute("width", String(width - 1));
  card.setAttribute("height", String(height - 1));
  card.setAttribute("rx", "14");
  card.setAttribute("fill", "#ffffff");
  card.setAttribute("stroke", "#d7e3db");
  card.setAttribute("stroke-width", "1");
  root.appendChild(card);

  const header = createSvgElement("rect");
  header.setAttribute("x", "1");
  header.setAttribute("y", "1");
  header.setAttribute("width", String(width - 2));
  header.setAttribute("height", String(headerHeight));
  header.setAttribute("rx", "14");
  header.setAttribute("fill", "#f8fbf9");
  root.appendChild(header);

  appendSvgText(root, {
    x: 22,
    y: 33,
    text: bubbleTitle.value || "Support vs F1-Score",
    fontSize: 18,
    fontWeight: "700",
    fill: "#14532d",
  });

  const chartGroup = createSvgElement("g");
  chartGroup.setAttribute("transform", `translate(${padX}, ${chartTop})`);
  chartGroup.appendChild(clonedSvg);
  root.appendChild(chartGroup);

  const infoPanel = createSvgElement("rect");
  infoPanel.setAttribute("x", String(padX));
  infoPanel.setAttribute("y", String(infoTop));
  infoPanel.setAttribute("width", String(chartWidth));
  infoPanel.setAttribute("height", String(infoHeight));
  infoPanel.setAttribute("rx", "10");
  infoPanel.setAttribute("fill", "#f8fbf9");
  infoPanel.setAttribute("stroke", "#d7e3db");
  infoPanel.setAttribute("stroke-width", "1");
  root.appendChild(infoPanel);

  appendSvgText(root, {
    x: padX + 12,
    y: infoTop + 22,
    text: "Selected point values",
    fontSize: 13,
    fontWeight: "700",
    fill: "#14532d",
  });

  const point = bubbleChart.value?.points?.[0] ?? null;
  if (point) {
    const leftX = padX + 12;
    const rightX = padX + chartWidth / 2 + 8;
    const rowY1 = infoTop + 44;
    const rowY2 = infoTop + 66;
    const rowY3 = infoTop + 88;

    appendSvgText(root, {
      x: leftX,
      y: rowY1,
      text: `Class: ${point.classId}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });
    appendSvgText(root, {
      x: rightX,
      y: rowY1,
      text: `Support: ${formatMetricValueForTooltip("support", point.support)}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });

    appendSvgText(root, {
      x: leftX,
      y: rowY2,
      text: `Precision: ${formatMetricValueForTooltip("precision", point.precision)}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });
    appendSvgText(root, {
      x: rightX,
      y: rowY2,
      text: `Recall: ${formatMetricValueForTooltip("recall", point.recall)}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });

    appendSvgText(root, {
      x: leftX,
      y: rowY3,
      text: `F1-Score: ${formatMetricValueForTooltip("f1", point.f1)}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });
    appendSvgText(root, {
      x: rightX,
      y: rowY3,
      text: `Intent: ${clampText(point.label, 42)}`,
      fontSize: 12,
      fontWeight: "600",
      fill: "#0f172a",
    });
  }

  return buildSvgBlobUrl(root, width, height);
};

// buildPrimaryCardSnapshot: Helper function used by this component.
const buildPrimaryCardSnapshot = () => {
  const primarySvg = primaryChartSvgRef.value;
  if (!(primarySvg instanceof SVGElement)) {
    return null;
  }

  const clonedSvg = cloneSvgWithInlineStyles(primarySvg);
  if (!(clonedSvg instanceof SVGElement)) {
    return null;
  }

  const viewBox = primarySvg.viewBox?.baseVal;
  const chartWidth = Math.max(1, Math.round(viewBox?.width || primarySvg.clientWidth || 800));
  const chartHeight = Math.max(1, Math.round(viewBox?.height || primarySvg.clientHeight || 260));
  clonedSvg.setAttribute("width", String(chartWidth));
  clonedSvg.setAttribute("height", String(chartHeight));

  const padX = 14;
  const padY = 10;
  const headerHeight = showMetricLegend.value ? 76 : 52;
  const chartTop = padY + headerHeight + 8;
  const width = chartWidth + padX * 2;
  const height = chartTop + chartHeight + 12;

  const root = createSvgElement("svg");
  root.setAttribute("xmlns", SVG_NS);
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  root.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const card = createSvgElement("rect");
  card.setAttribute("x", "0.5");
  card.setAttribute("y", "0.5");
  card.setAttribute("width", String(width - 1));
  card.setAttribute("height", String(height - 1));
  card.setAttribute("rx", "14");
  card.setAttribute("fill", "#ffffff");
  card.setAttribute("stroke", "#d7e3db");
  card.setAttribute("stroke-width", "1");
  root.appendChild(card);

  const header = createSvgElement("rect");
  header.setAttribute("x", "1");
  header.setAttribute("y", "1");
  header.setAttribute("width", String(width - 2));
  header.setAttribute("height", String(headerHeight));
  header.setAttribute("rx", "14");
  header.setAttribute("fill", "#f8fbf9");
  root.appendChild(header);

  appendSvgText(root, {
    x: 22,
    y: 33,
    text: distributionTitle.value,
    fontSize: 18,
    fontWeight: "700",
    fill: "#14532d",
  });

  if (showMetricLegend.value && metricLegendItems.value.length > 0) {
    let cursorX = 22;
    const legendY = 58;
    metricLegendItems.value.forEach((item) => {
      const dot = createSvgElement("circle");
      dot.setAttribute("cx", String(cursorX + 5));
      dot.setAttribute("cy", String(legendY - 4));
      dot.setAttribute("r", "4.5");
      dot.setAttribute("fill", item.color || "#166534");
      root.appendChild(dot);

      appendSvgText(root, {
        x: cursorX + 14,
        y: legendY,
        text: item.label,
        fontSize: 12,
        fontWeight: "600",
        fill: "#334155",
      });

      cursorX += Math.max(80, item.label.length * 8 + 28);
    });
  }

  const chartGroup = createSvgElement("g");
  chartGroup.setAttribute("transform", `translate(${padX}, ${chartTop})`);
  chartGroup.appendChild(clonedSvg);
  root.appendChild(chartGroup);

  return buildSvgBlobUrl(root, width, height);
};

// buildQualityCardSnapshot: Helper function used by this component.
const buildQualityCardSnapshot = () => {
  const qualitySvg = qualityChartSvgRef.value;
  if (!(qualitySvg instanceof SVGElement)) {
    return null;
  }

  const clonedSvg = cloneSvgWithInlineStyles(qualitySvg);
  if (!(clonedSvg instanceof SVGElement)) {
    return null;
  }

  const pieSize = 220;
  clonedSvg.setAttribute("width", String(pieSize));
  clonedSvg.setAttribute("height", String(pieSize));

  const exportBands = qualityBands.value;
  const longestBandLabel = Math.max(...exportBands.map((band) => String(band.label || "").length), 8);
  const longestCountLabel = Math.max(
    ...exportBands.map((band) => `${band.count} intents`.length),
    8
  );

  const col1Width = Math.max(96, longestBandLabel * 8 + 18);
  const col2Width = Math.max(96, longestCountLabel * 8 + 18);
  const col3Width = 84;
  const legendPaddingX = 16;
  const legendGap = 16;
  const legendLeadOffset = 22;

  const padX = 14;
  const padY = 10;
  const headerHeight = 52;
  const contentTop = padY + headerHeight + 8;
  const pieX = padX + 20;
  const legendPanelX = pieX + pieSize + 24;
  const legendPanelW =
    legendPaddingX * 2 + legendLeadOffset + col1Width + legendGap + col2Width + legendGap + col3Width;
  const width = legendPanelX + legendPanelW + padX;
  const height = contentTop + pieSize + 18;

  const root = createSvgElement("svg");
  root.setAttribute("xmlns", SVG_NS);
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  root.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const card = createSvgElement("rect");
  card.setAttribute("x", "0.5");
  card.setAttribute("y", "0.5");
  card.setAttribute("width", String(width - 1));
  card.setAttribute("height", String(height - 1));
  card.setAttribute("rx", "14");
  card.setAttribute("fill", "#ffffff");
  card.setAttribute("stroke", "#d7e3db");
  card.setAttribute("stroke-width", "1");
  root.appendChild(card);

  const header = createSvgElement("rect");
  header.setAttribute("x", "1");
  header.setAttribute("y", "1");
  header.setAttribute("width", String(width - 2));
  header.setAttribute("height", String(headerHeight));
  header.setAttribute("rx", "14");
  header.setAttribute("fill", "#f8fbf9");
  root.appendChild(header);

  appendSvgText(root, {
    x: 22,
    y: 33,
    text: qualityTitle.value || "F1-Score Quality Distribution",
    fontSize: 18,
    fontWeight: "700",
    fill: "#14532d",
  });

  const chartGroup = createSvgElement("g");
  chartGroup.setAttribute("transform", `translate(${pieX}, ${contentTop})`);
  chartGroup.appendChild(clonedSvg);
  root.appendChild(chartGroup);

  const legendPanelY = contentTop + 8;
  const legendPanelH = pieSize - 16;

  const legendPanel = createSvgElement("rect");
  legendPanel.setAttribute("x", String(legendPanelX));
  legendPanel.setAttribute("y", String(legendPanelY));
  legendPanel.setAttribute("width", String(legendPanelW));
  legendPanel.setAttribute("height", String(legendPanelH));
  legendPanel.setAttribute("rx", "10");
  legendPanel.setAttribute("fill", "#f8fbf9");
  legendPanel.setAttribute("stroke", "#d7e3db");
  legendPanel.setAttribute("stroke-width", "1");
  root.appendChild(legendPanel);

  appendSvgText(root, {
    x: legendPanelX + 14,
    y: legendPanelY + 24,
    text: "Legend and values",
    fontSize: 13,
    fontWeight: "700",
    fill: "#14532d",
  });

  exportBands.forEach((band, index) => {
    const rowY = legendPanelY + 48 + index * 36;
    const labelX = legendPanelX + legendPaddingX + legendLeadOffset;
    const countX = labelX + col1Width + legendGap;
    const percentX = countX + col2Width + legendGap + col3Width;

    const dot = createSvgElement("circle");
    dot.setAttribute("cx", String(labelX - 14));
    dot.setAttribute("cy", String(rowY - 5));
    dot.setAttribute("r", "6");
    dot.setAttribute("fill", qualityBandColors.value[band.key] || "#9ca3af");
    root.appendChild(dot);

    appendSvgText(root, {
      x: labelX,
      y: rowY,
      text: band.label,
      fontSize: 13,
      fontWeight: "600",
      fill: "#0f172a",
    });

    appendSvgText(root, {
      x: countX,
      y: rowY,
      text: `${band.count} intents`,
      fontSize: 13,
      fontWeight: "600",
      fill: "#0f172a",
    });

    appendSvgText(root, {
      x: percentX,
      y: rowY,
      text: `${band.share.toFixed(1)}%`,
      fontSize: 13,
      fontWeight: "700",
      fill: "#14532d",
      textAnchor: "end",
    });
  });

  return buildSvgBlobUrl(root, width, height);
};

// buildFullCardSnapshot: Helper function used by this component.
const buildFullCardSnapshot = (chartKey) => {
  const cardElement = getChartCardElement(chartKey);
  if (!(cardElement instanceof Element)) {
    return null;
  }

  const clonedCard = cloneElementWithInlineStyles(cardElement);
  if (!(clonedCard instanceof Element)) {
    return null;
  }

  // Remove export buttons from snapshot output.
  clonedCard.querySelectorAll(".chart-export-button").forEach((node) => node.remove());

  const rect = cardElement.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || cardElement.clientWidth || 800));
  const height = Math.max(1, Math.round(rect.height || cardElement.clientHeight || 320));

  const wrapper = document.createElement("div");
  wrapper.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  wrapper.style.width = `${width}px`;
  wrapper.style.height = `${height}px`;
  wrapper.style.background = "#ffffff";
  wrapper.style.boxSizing = "border-box";
  wrapper.appendChild(clonedCard);

  const snapshotSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  snapshotSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  snapshotSvg.setAttribute("width", String(width));
  snapshotSvg.setAttribute("height", String(height));
  snapshotSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const foreignObject = document.createElementNS("http://www.w3.org/2000/svg", "foreignObject");
  foreignObject.setAttribute("x", "0");
  foreignObject.setAttribute("y", "0");
  foreignObject.setAttribute("width", String(width));
  foreignObject.setAttribute("height", String(height));
  foreignObject.appendChild(wrapper);
  snapshotSvg.appendChild(foreignObject);

  return buildSvgBlobUrl(snapshotSvg, width, height);
};

// buildSvgOnlySnapshot: Helper function used by this component.
const buildSvgOnlySnapshot = (chartKey) => {
  const svgElement = getChartSvgElement(chartKey);
  if (!(svgElement instanceof SVGElement)) {
    return null;
  }

  const clonedSvg = cloneSvgWithInlineStyles(svgElement);
  if (!(clonedSvg instanceof SVGElement)) {
    return null;
  }

  const viewBox = svgElement.viewBox?.baseVal;
  const width = Math.max(1, Math.round(viewBox?.width || svgElement.clientWidth || 800));
  const height = Math.max(1, Math.round(viewBox?.height || svgElement.clientHeight || 260));
  clonedSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clonedSvg.setAttribute("width", String(width));
  clonedSvg.setAttribute("height", String(height));

  // Ensure Support-vs-Metric export always includes a visible title
  // even when full-card rendering falls back to SVG-only mode.
  if (chartKey === "bubble") {
    const padX = 14;
    const padY = 10;
    const headerHeight = 52;
    const chartTop = padY + headerHeight + 8;
    const wrappedWidth = width + padX * 2;
    const wrappedHeight = chartTop + height + 12;

    const root = createSvgElement("svg");
    root.setAttribute("xmlns", SVG_NS);
    root.setAttribute("width", String(wrappedWidth));
    root.setAttribute("height", String(wrappedHeight));
    root.setAttribute("viewBox", `0 0 ${wrappedWidth} ${wrappedHeight}`);

    const card = createSvgElement("rect");
    card.setAttribute("x", "0.5");
    card.setAttribute("y", "0.5");
    card.setAttribute("width", String(wrappedWidth - 1));
    card.setAttribute("height", String(wrappedHeight - 1));
    card.setAttribute("rx", "14");
    card.setAttribute("fill", "#ffffff");
    card.setAttribute("stroke", "#d7e3db");
    card.setAttribute("stroke-width", "1");
    root.appendChild(card);

    const header = createSvgElement("rect");
    header.setAttribute("x", "1");
    header.setAttribute("y", "1");
    header.setAttribute("width", String(wrappedWidth - 2));
    header.setAttribute("height", String(headerHeight));
    header.setAttribute("rx", "14");
    header.setAttribute("fill", "#f8fbf9");
    root.appendChild(header);

    appendSvgText(root, {
      x: 22,
      y: 33,
      text: bubbleTitle.value || "Support vs F1-Score",
      fontSize: 18,
      fontWeight: "700",
      fill: "#14532d",
    });

    const chartGroup = createSvgElement("g");
    chartGroup.setAttribute("transform", `translate(${padX}, ${chartTop})`);
    chartGroup.appendChild(clonedSvg);
    root.appendChild(chartGroup);

    return buildSvgBlobUrl(root, wrappedWidth, wrappedHeight);
  }

  return buildSvgBlobUrl(clonedSvg, width, height);
};

// createChartImageBlob: Async helper function used by this component.
const createChartImageBlob = async (chartKey) => {
  let fullCardSnapshot = null;
  let fallbackSnapshot = null;

  try {
    if (chartKey === "bubble") {
      fullCardSnapshot = buildBubbleCardSnapshot() || buildFullCardSnapshot(chartKey);
    } else if (chartKey === "primary") {
      fullCardSnapshot = buildPrimaryCardSnapshot() || buildFullCardSnapshot(chartKey);
    } else if (chartKey === "quality") {
      fullCardSnapshot = buildQualityCardSnapshot() || buildFullCardSnapshot(chartKey);
    } else {
      fullCardSnapshot = buildFullCardSnapshot(chartKey);
    }
  } catch (error) {
    console.warn("Failed to prepare full-card chart snapshot:", error);
  }

  try {
    fallbackSnapshot = buildSvgOnlySnapshot(chartKey);
  } catch (error) {
    console.warn("Failed to prepare SVG-only chart snapshot:", error);
  }

  if (!fullCardSnapshot && !fallbackSnapshot) {
    console.error("Chart export failed: no export snapshot could be created.");
    return null;
  }

  try {
    if (fullCardSnapshot) {
      return await renderSvgUrlToPngBlob(
        fullCardSnapshot.svgUrl,
        fullCardSnapshot.width,
        fullCardSnapshot.height
      );
    }
  } catch (error) {
    console.warn("Full card export failed, falling back to SVG-only export:", error);
  } finally {
    if (fullCardSnapshot?.svgUrl) {
      URL.revokeObjectURL(fullCardSnapshot.svgUrl);
    }
  }

  try {
    if (!fallbackSnapshot) {
      return null;
    }
    return await renderSvgUrlToPngBlob(
      fallbackSnapshot.svgUrl,
      fallbackSnapshot.width,
      fallbackSnapshot.height
    );
  } catch (error) {
    console.error("Chart export failed:", error);
    return null;
  } finally {
    if (fallbackSnapshot?.svgUrl) {
      URL.revokeObjectURL(fallbackSnapshot.svgUrl);
    }
  }
};

// exportChart: Async helper function used by this component.
const exportChart = async (chartKey) => {
  const imageBlob = await createChartImageBlob(chartKey);
  if (!imageBlob) {
    return;
  }
  downloadBlob(imageBlob, `${getChartFileBaseName(chartKey)}.png`);
};

// getExportableChartKeys: Helper function used by this component.
const getExportableChartKeys = () => {
  const keys = ["primary"];
  if (showSecondaryCharts.value) {
    keys.push("bubble");
  }
  if (showQualityChart.value) {
    keys.push("quality");
  }
  return keys;
};

// exportDashboardChartsZip: Async helper function used by this component.
const exportDashboardChartsZip = async () => {
  if (isExportingDashboardZip.value) {
    return;
  }

  isExportingDashboardZip.value = true;
  try {
    const exportableChartKeys = getExportableChartKeys();
    if (exportableChartKeys.length === 0) {
      return;
    }

    const zipEntries = [];
    for (const chartKey of exportableChartKeys) {
      const imageBlob = await createChartImageBlob(chartKey);
      if (!imageBlob) {
        continue;
      }
      const imageBytes = new Uint8Array(await imageBlob.arrayBuffer());
      zipEntries.push({
        name: `${getChartFileBaseName(chartKey)}.png`,
        data: imageBytes,
      });
    }

    if (zipEntries.length === 0) {
      return;
    }

    const fileStamp = new Date().toISOString().replace(/[:.]/g, "-");
    const zipBlob = createStoredZipBlob(zipEntries, "application/zip");
    downloadBlob(zipBlob, `performance-dashboard-graphs-${fileStamp}.zip`);
  } catch (error) {
    console.error("Failed to export dashboard charts ZIP:", error);
  } finally {
    isExportingDashboardZip.value = false;
  }
};

// primarySelectedMetricKey: Computed value derived from reactive state.
const primarySelectedMetricKey = computed(() => selectedMetrics.value[0] || "f1");
// isMultiMetricMode: Computed value derived from reactive state.
const isMultiMetricMode = computed(() => selectedMetrics.value.length > 1);

// chartSeries: Computed value derived from reactive state.
const chartSeries = computed(() => {
  if (isMultiMetricMode.value) {
    return selectedMetrics.value.map((metricKey) => ({
      metricKey,
      valueKey: metricKey,
      label: getMetricLabel(metricKey),
      color: INTENT_DISTRIBUTION_METRIC_COLORS[metricKey] || INTENT_DISTRIBUTION_METRIC_COLORS.f1,
    }));
  }

  const selectedMetricKey = primarySelectedMetricKey.value;
  return [
    {
      metricKey: selectedMetricKey,
      valueKey: selectedMetricKey,
      label: getMetricLabel(selectedMetricKey),
      color:
        INTENT_DISTRIBUTION_METRIC_COLORS[selectedMetricKey] ||
        INTENT_DISTRIBUTION_METRIC_COLORS.f1,
    },
  ];
});

// showMetricLegend: Computed value derived from reactive state.
const showMetricLegend = computed(() => isMultiMetricMode.value);
// metricLegendItems: Computed value derived from reactive state.
const metricLegendItems = computed(() =>
  chartSeries.value.map((series) => ({
    key: series.metricKey,
    label: series.label,
    color: series.color,
  }))
);

// showQualityChart: Computed value derived from reactive state.
const showQualityChart = computed(
  () => !isMultiMetricMode.value && primarySelectedMetricKey.value !== "support"
);
// showSecondaryCharts: Computed value derived from reactive state.
const showSecondaryCharts = computed(
  () => !isMultiMetricMode.value && primarySelectedMetricKey.value !== "support"
);

// distributionTitle: Computed value derived from reactive state.
const distributionTitle = computed(() => {
  if (isMultiMetricMode.value) {
    return "Intent Distribution";
  }
  return `Intent Distribution (${chartSeries.value[0]?.label || "F1-Score"})`;
});

// bubbleMetricKey: Computed value derived from reactive state.
const bubbleMetricKey = computed(() =>
  primarySelectedMetricKey.value === "support" ? "f1" : primarySelectedMetricKey.value
);
// bubbleMetricLabel: Computed value derived from reactive state.
const bubbleMetricLabel = computed(() => getMetricLabel(bubbleMetricKey.value));
// bubbleTitle: Computed value derived from reactive state.
const bubbleTitle = computed(() => `Support vs ${bubbleMetricLabel.value}`);

// qualityMetricKey: Computed value derived from reactive state.
const qualityMetricKey = computed(() => chartSeries.value[0]?.valueKey || "f1");
// qualityTitle: Computed value derived from reactive state.
const qualityTitle = computed(() => `${getMetricLabel(qualityMetricKey.value)} Quality Distribution`);

// qualityBandColors: Computed value derived from reactive state.
const qualityBandColors = computed(() => ({
  excellent: "#166534",
  good: "#47a86a",
  fair: "#9bd4ad",
  low: "#f1c259",
}));

// resolveQualityBandKey: Helper function used by this component.
const resolveQualityBandKey = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return "low";
  }
  if (numeric >= 0.9) {
    return "excellent";
  }
  if (numeric >= 0.8) {
    return "good";
  }
  if (numeric >= 0.7) {
    return "fair";
  }
  return "low";
};

// dashboardMetricKey: Computed value derived from reactive state.
const dashboardMetricKey = computed(() =>
  primarySelectedMetricKey.value === "support" ? "support" : primarySelectedMetricKey.value
);

// dashboardMetricLabel: Computed value derived from reactive state.
const dashboardMetricLabel = computed(() => {
  if (dashboardMetricKey.value === "support") return "Support";
  if (dashboardMetricKey.value === "precision") return "Precision";
  if (dashboardMetricKey.value === "recall") return "Recall";
  return "F1";
});

// lowMetricIntentLabel: Computed value derived from reactive state.
const lowMetricIntentLabel = computed(() => {
  if (dashboardMetricKey.value === "support") return "Low-Support Intents";
  if (dashboardMetricKey.value === "precision") return "Low-Precision Intents";
  if (dashboardMetricKey.value === "recall") return "Low-Recall Intents";
  return "Low-F1 Intents";
});

// metricValue: Helper function used by this component.
const metricValue = (row, metricKey) => {
  const value = Number(row?.[metricKey] ?? 0);
  return Number.isFinite(value) ? value : 0;
};

// formatPercent: Helper function used by this component.
const formatPercent = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "N/A";
  }
  return `${(num * 100).toFixed(2)}%`;
};

// formatCount: Helper function used by this component.
const formatCount = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "N/A";
  }
  return num.toLocaleString();
};

// intentOptions: Computed value derived from reactive state.
const intentOptions = computed(() =>
  props.rows
    .slice()
    .sort((a, b) => Number(a.classId) - Number(b.classId))
    .map((row) => ({
      value: String(row.classId),
      label: String(row.label || ""),
    }))
);

// normalizedIntentQuery: Computed value derived from reactive state.
const normalizedIntentQuery = computed(() => intentSearchTerm.value.trim().toLowerCase());

// suggestedIntentOptions: Computed value derived from reactive state.
const suggestedIntentOptions = computed(() => {
  const query = normalizedIntentQuery.value;
  const options = intentOptions.value;

  if (!query) {
    return options;
  }

  const exactClass = [];
  const startsWithClass = [];
  const startsWith = [];
  const contains = [];
  const others = [];

  options.forEach((option) => {
    const classValue = String(option.value || "").toLowerCase();
    const label = String(option.label || "").toLowerCase();
    if (classValue === query) {
      exactClass.push(option);
      return;
    }
    if (classValue.startsWith(query)) {
      startsWithClass.push(option);
      return;
    }
    if (label.startsWith(query)) {
      startsWith.push(option);
      return;
    }
    if (label.includes(query)) {
      contains.push(option);
      return;
    }
    others.push(option);
  });

  return [...exactClass, ...startsWithClass, ...startsWith, ...contains, ...others];
});

// openIntentSuggestions: Helper function used by this component.
const openIntentSuggestions = () => {
  showIntentSuggestions.value = true;
  activeIntentSuggestionIndex.value = -1;
};

// closeIntentSuggestions: Helper function used by this component.
const closeIntentSuggestions = () => {
  showIntentSuggestions.value = false;
  activeIntentSuggestionIndex.value = -1;
};

// clearIntentSearch: Helper function used by this component.
const clearIntentSearch = () => {
  intentSearchTerm.value = "";
  appliedIntentQuery.value = "";
  showIntentSuggestions.value = true;
  activeIntentSuggestionIndex.value = -1;
};

// handleIntentInput: Helper function used by this component.
const handleIntentInput = () => {
  showIntentSuggestions.value = true;
  activeIntentSuggestionIndex.value = -1;
};

// applyIntentSuggestion: Helper function used by this component.
const applyIntentSuggestion = (label) => {
  const next = String(label || "");
  intentSearchTerm.value = next;
  appliedIntentQuery.value = next.trim().toLowerCase();
  closeIntentSuggestions();
};

// moveIntentSuggestion: Helper function used by this component.
const moveIntentSuggestion = (step) => {
  if (!showIntentSuggestions.value) {
    showIntentSuggestions.value = true;
  }
  const total = suggestedIntentOptions.value.length;
  if (total === 0) {
    activeIntentSuggestionIndex.value = -1;
    return;
  }

  let nextIndex = activeIntentSuggestionIndex.value + step;
  if (nextIndex < 0) {
    nextIndex = total - 1;
  } else if (nextIndex >= total) {
    nextIndex = 0;
  }
  activeIntentSuggestionIndex.value = nextIndex;
};

// handleIntentEnter: Helper function used by this component.
const handleIntentEnter = () => {
  if (!showIntentSuggestions.value) {
    appliedIntentQuery.value = normalizedIntentQuery.value;
    return;
  }

  const total = suggestedIntentOptions.value.length;
  if (total === 0) {
    closeIntentSuggestions();
    return;
  }

  const activeIndex = activeIntentSuggestionIndex.value;
  if (activeIndex >= 0 && activeIndex < total) {
    applyIntentSuggestion(suggestedIntentOptions.value[activeIndex]?.label);
    return;
  }

  const exact = suggestedIntentOptions.value.find(
    (option) => String(option.label || "").toLowerCase() === normalizedIntentQuery.value
  );
  if (exact) {
    applyIntentSuggestion(exact.label);
    return;
  }

  appliedIntentQuery.value = normalizedIntentQuery.value;
  closeIntentSuggestions();
};

// Handle all "click outside" logic for all floating menus in the metrics dashboard
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Intent Search Suggestions
  if (showIntentSuggestions.value && !intentSearchBoxRef.value?.contains(target)) {
    closeIntentSuggestions();
  }

  // 2. Metric Dropdown
  if (isMetricMenuOpen.value && !metricDropdownRef.value?.contains(target)) {
    closeMetricMenu();
  }

  // 3. Sort Menu
  if (isSortMenuOpen.value && !sortDropdownRef.value?.contains(target)) {
    closeSortMenu();
  }

  // 4. Focus Menu
  if (isFocusMenuOpen.value && !focusDropdownRef.value?.contains(target)) {
    closeFocusMenu();
  }
});

// filteredRows: Computed value derived from reactive state.
const filteredRows = computed(() => {
  let data = props.rows.slice();

  const query = appliedIntentQuery.value;
  const exactClassOption = intentOptions.value.find(
    (option) => String(option.value || "").toLowerCase() === query
  );
  const exactIntentOption = intentOptions.value.find(
    (option) => String(option.label || "").toLowerCase() === query
  );

  if (exactClassOption) {
    data = data.filter((row) => String(row.classId) === String(exactClassOption.value));
  } else if (exactIntentOption) {
    data = data.filter((row) => String(row.classId) === String(exactIntentOption.value));
  }

  if (!query) {
    return data;
  }

  if (/^\d+$/.test(query)) {
    return data.filter((row) => String(row.classId).startsWith(query));
  }

  return data.filter((row) => String(row.label || "").toLowerCase().includes(query));
});

// focusedRows: Computed value derived from reactive state.
const focusedRows = computed(() => {
  const rows = filteredRows.value.slice();
  if (focusMode.value === "all" || rows.length <= 20) {
    return rows;
  }

  const focusMetricKey = primarySelectedMetricKey.value;
  const sortedByMetric = rows
    .slice()
    .sort((a, b) => metricValue(a, focusMetricKey) - metricValue(b, focusMetricKey));

  if (focusMode.value === "bottom_20") {
    return sortedByMetric.slice(0, 20);
  }

  return sortedByMetric.slice(-20);
});

// sortedRows: Computed value derived from reactive state.
const sortedRows = computed(() => {
  const data = focusedRows.value.slice();
  const sortMetricKey = primarySelectedMetricKey.value;
  switch (sortMode.value) {
    case "value_desc":
      return data.sort((a, b) => metricValue(b, sortMetricKey) - metricValue(a, sortMetricKey));
    case "value_asc":
      return data.sort((a, b) => metricValue(a, sortMetricKey) - metricValue(b, sortMetricKey));
    case "class":
    default:
      return data.sort((a, b) => Number(a.classId) - Number(b.classId));
  }
});

// showDenseClassTicks: Computed value derived from reactive state.
const showDenseClassTicks = computed(
  () =>
    isMultiMetricMode.value ||
    sortMode.value === "value_desc" ||
    sortMode.value === "value_asc"
);

// supportSummary: Computed value derived from reactive state.
const supportSummary = computed(() => {
  const rows = props.rows || [];
  const totalSupport = rows.reduce((sum, row) => sum + metricValue(row, "support"), 0);
  return { totalSupport };
});

// lowMetricIntentCount: Computed value derived from reactive state.
const lowMetricIntentCount = computed(() => {
  const rows = props.rows || [];
  if (!rows.length) {
    return 0;
  }

  if (dashboardMetricKey.value === "support") {
    return rows.filter((row) => metricValue(row, "support") < 5).length;
  }

  return rows.filter((row) => metricValue(row, dashboardMetricKey.value) < 0.7).length;
});

// kpiCards: Computed value derived from reactive state.
const kpiCards = computed(() => {
  const isSupportMetric = dashboardMetricKey.value === "support";

  const macroValue = isSupportMetric
    ? formatCount(supportSummary.value.totalSupport)
    : dashboardMetricKey.value === "precision"
      ? formatPercent(props.overview?.macroPrecision)
      : dashboardMetricKey.value === "recall"
        ? formatPercent(props.overview?.macroRecall)
        : formatPercent(props.overview?.macroF1);

  const weightedValue = isSupportMetric
    ? formatCount(supportSummary.value.totalSupport)
    : dashboardMetricKey.value === "precision"
      ? formatPercent(props.overview?.weightedPrecision)
      : dashboardMetricKey.value === "recall"
        ? formatPercent(props.overview?.weightedRecall)
        : formatPercent(props.overview?.weightedF1);

  const metricName = dashboardMetricLabel.value;

  return [
    {
      label: "Accuracy",
      value: formatPercent(props.overview?.accuracy),
      hint: "Overall correct predictions / total samples.",
    },
    {
      label: `Macro ${metricName}`,
      value: macroValue,
      hint: isSupportMetric
        ? "Support view: sum of support across all intents."
        : `Macro ${metricName}: average of intent-level ${metricName.toLowerCase()} values.`,
    },
    {
      label: `Weighted ${metricName}`,
      value: weightedValue,
      hint: isSupportMetric
        ? "Support view: sum of support across all intents."
        : `Weighted ${metricName}: support-weighted average of intent-level ${metricName.toLowerCase()} values.`,
    },
    {
      label: "Total Samples",
      value: formatCount(props.overview?.totalSamples),
      hint: "Total number of evaluated samples.",
    },
    {
      label: lowMetricIntentLabel.value,
      value: formatCount(lowMetricIntentCount.value),
      hint: isSupportMetric
        ? "Count of intents where support is less than 5."
        : `Count of intents where ${metricName} is below 0.70.`,
    },
  ];
});

// qualityBands: Computed value derived from reactive state.
const qualityBands = computed(() => {
  const rows = sortedRows.value;
  const total = rows.length || 1;
  const counts = {
    excellent: 0,
    good: 0,
    fair: 0,
    low: 0,
  };

  rows.forEach((row) => {
    const value = metricValue(row, qualityMetricKey.value);
    const bandKey = resolveQualityBandKey(value);
    counts[bandKey] += 1;
  });

  return [
    { key: "excellent", label: ">= 0.90", count: counts.excellent },
    { key: "good", label: "0.80 - 0.89", count: counts.good },
    { key: "fair", label: "0.70 - 0.79", count: counts.fair },
    { key: "low", label: "< 0.70", count: counts.low },
  ].map((item) => ({
    ...item,
    share: (item.count / total) * 100,
  }));
});

// qualityLegendBands: Computed value derived from reactive state.
const qualityLegendBands = computed(() => qualityBands.value.filter((band) => band.count > 0));

// updateHoveredPopupPosition: Helper function used by this component.
const updateHoveredPopupPosition = (event, xRef, yRef) => {
  const x = Number(event?.clientX ?? 0);
  const y = Number(event?.clientY ?? 0);
  xRef.value = x;
  yRef.value = y;
};

// updateHoveredQualityInfoPosition: Helper function used by this component.
const updateHoveredQualityInfoPosition = (event) => {
  updateHoveredPopupPosition(event, hoveredQualityInfoX, hoveredQualityInfoY);
};

// setHoveredQualityInfo: Helper function used by this component.
const setHoveredQualityInfo = (text, event) => {
  hoveredQualityInfo.value = String(text || "");
  updateHoveredQualityInfoPosition(event);
};

// moveHoveredQualityInfo: Helper function used by this component.
const moveHoveredQualityInfo = (event) => {
  if (!hoveredQualityInfo.value) {
    return;
  }
  updateHoveredQualityInfoPosition(event);
};

// clearHoveredQualityInfo: Helper function used by this component.
const clearHoveredQualityInfo = () => {
  hoveredQualityInfo.value = "";
};

// updateHoveredBarInfoPosition: Helper function used by this component.
const updateHoveredBarInfoPosition = (event) => {
  updateHoveredPopupPosition(event, hoveredBarInfoX, hoveredBarInfoY);
};

// setHoveredBarInfo: Helper function used by this component.
const setHoveredBarInfo = (text, event) => {
  hoveredBarInfo.value = String(text || "");
  updateHoveredBarInfoPosition(event);
};

// moveHoveredBarInfo: Helper function used by this component.
const moveHoveredBarInfo = (event) => {
  if (!hoveredBarInfo.value) {
    return;
  }
  updateHoveredBarInfoPosition(event);
};

// clearHoveredBarInfo: Helper function used by this component.
const clearHoveredBarInfo = () => {
  hoveredBarInfo.value = "";
};

// polarToCartesian: Helper function used by this component.
const polarToCartesian = (cx, cy, radius, angleDeg) => {
  const radians = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians),
  };
};

// qualityPieSegments: Computed value derived from reactive state.
const qualityPieSegments = computed(() => {
  const bands = qualityLegendBands.value;
  if (!bands.length) {
    return [];
  }

  if (bands.length === 1) {
    const band = bands[0];
    return [
      {
        key: band.key,
        fullCircle: true,
        d: "",
        color: qualityBandColors.value[band.key] || "#9ca3af",
        tooltip: `${band.label}: ${band.count} (${band.share.toFixed(1)}%)`,
        style: {
          "--slice-dx": "0px",
          "--slice-dy": "0px",
        },
      },
    ];
  }

  const cx = 100;
  const cy = 100;
  const radius = 88;
  const popDistance = 6;
  let currentAngle = 0;

  return bands.map((band) => {
    const sweep = (Math.max(0, Number(band.share) || 0) / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = startAngle + sweep;
    const midAngle = startAngle + sweep / 2;
    currentAngle = endAngle;

    const start = polarToCartesian(cx, cy, radius, startAngle);
    const end = polarToCartesian(cx, cy, radius, endAngle);
    const largeArcFlag = sweep > 180 ? 1 : 0;
    const d = `M ${cx} ${cy} L ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)} Z`;
    const midRadians = ((midAngle - 90) * Math.PI) / 180;
    const dx = Math.cos(midRadians) * popDistance;
    const dy = Math.sin(midRadians) * popDistance;

    return {
      key: band.key,
      fullCircle: false,
      d,
      color: qualityBandColors.value[band.key] || "#9ca3af",
      tooltip: `${band.label}: ${band.count} (${band.share.toFixed(1)}%)`,
      style: {
        "--slice-dx": `${dx.toFixed(2)}px`,
        "--slice-dy": `${dy.toFixed(2)}px`,
      },
    };
  });
});

// formatMetricValueForTooltip: Helper function used by this component.
const formatMetricValueForTooltip = (metricKey, value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "0";
  }
  if (metricKey === "support") {
    return `${Math.round(num)}`;
  }
  return num.toFixed(3);
};

// buildBarTooltip: Helper function used by this component.
const buildBarTooltip = (row, metricKey, metricLabel, value) => {
  const detailMetricKeys = ["support", "precision", "recall", "f1"];
  const detailLines = detailMetricKeys
    .filter((key) => key !== metricKey)
    .map((key) => `${getMetricLabel(key)}: ${formatMetricValueForTooltip(key, metricValue(row, key))}`);

  return (
    `Class ${row.classId}\n` +
    `Intent: ${row.label}\n` +
    `${metricLabel}: ${formatMetricValueForTooltip(metricKey, value)}` +
    (detailLines.length > 0 ? `\n${detailLines.join("\n")}` : "")
  );
};

// buildChart: Helper function used by this component.
const buildChart = (rows, seriesList, showDenseTicks = false) => {
  const total = rows.length;
  const series = Array.isArray(seriesList) && seriesList.length > 0 ? seriesList : [];
  const seriesCount = Math.max(1, series.length);
  const perClassWidth = seriesCount > 1 ? 44 : 24;
  const width = Math.max(760, total * perClassWidth + 86);
  const height = seriesCount > 1 ? 320 : 300;
  const paddingLeft = seriesCount > 1 ? 28 : 38;
  const paddingRight = seriesCount > 1 ? 10 : 16;
  const paddingTop = 16;
  const paddingBottom = 34;
  const plotWidth = Math.max(80, width - paddingLeft - paddingRight);
  const plotHeight = Math.max(60, height - paddingTop - paddingBottom);
  const plotBottom = paddingTop + plotHeight;

  if (total === 0 || series.length === 0) {
    return {
      width,
      height,
      paddingLeft,
      paddingRight,
      plotBottom,
      bars: [],
      ticks: [],
      yTicks: [],
    };
  }

  const maxValue = Math.max(
    ...rows.flatMap((item) => series.map((metricSeries) => metricValue(item, metricSeries.valueKey))),
    1
  );
  // Keep bars anchored from the left even when filtered to very few intents.
  const slot = Math.max(18, plotWidth / Math.max(total, 1));
  const plotStartX = paddingLeft;
  const groupGap = seriesCount > 1 ? 2 : 0;
  const maxGroupWidth = Math.max(8, slot * (seriesCount > 1 ? 0.9 : 0.82));
  const rawBarWidth = (maxGroupWidth - groupGap * (seriesCount - 1)) / seriesCount;
  const barWidth = Math.max(3, Math.min(14, rawBarWidth));
  const groupWidth = barWidth * seriesCount + groupGap * (seriesCount - 1);
  const useCountTicks = maxValue > 1.5;
  const minHoverHeight = 12;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const y = plotBottom - ratio * plotHeight;
    const rawValue = maxValue * ratio;
    const label = useCountTicks
      ? `${Math.round(rawValue)}`
      : rawValue.toFixed(2).replace(/\.?0+$/, "");
    return {
      ratio,
      y,
      label,
    };
  });

  const bars = rows.flatMap((item, index) => {
    const groupStartX = plotStartX + index * slot + (slot - groupWidth) / 2;
    return series.map((metricSeries, seriesIndex) => {
      const raw = metricValue(item, metricSeries.valueKey);
      const ratio = maxValue > 0 ? raw / maxValue : 0;
      const barHeight = raw > 0 ? Math.max(1, ratio * plotHeight) : 0;
      const hitHeight = Math.max(barHeight, minHoverHeight);
      const x = groupStartX + seriesIndex * (barWidth + groupGap);
      const y = plotBottom - barHeight;
      const hitY = plotBottom - hitHeight;
      return {
        classId: item.classId,
        metricKey: metricSeries.metricKey,
        x,
        y,
        width: barWidth,
        height: barHeight,
        hitHeight,
        hitY,
        fill: metricSeries.color,
        tooltip: buildBarTooltip(item, metricSeries.valueKey, metricSeries.label, raw),
      };
    });
  });

  const labelStep = 1;
  const ticks = rows
    .map((item, index) => ({ item, index }))
    .filter(({ index }) => index % labelStep === 0 || index === total - 1)
    .map(({ item, index }) => ({
      index,
      x: plotStartX + index * slot + slot / 2,
      label: String(item.classId),
      small: total > 30 || showDenseTicks,
    }));

  return {
    width,
    height,
    paddingLeft,
    paddingRight,
    plotBottom,
    bars,
    ticks,
    yTicks,
  };
};

// buildBubbleChart: Helper function used by this component.
const buildBubbleChart = (rows, metricKey, metricLabel) => {
  const width = 560;
  const height = 280;
  const paddingLeft = 44;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  const plotWidth = Math.max(80, width - paddingLeft - paddingRight);
  const plotHeight = Math.max(60, height - paddingTop - paddingBottom);
  const plotBottom = paddingTop + plotHeight;

  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      width,
      height,
      paddingLeft,
      paddingRight,
      paddingTop,
      plotBottom,
      xTicks: [],
      yTicks: [],
      points: [],
    };
  }

  const maxSupport = Math.max(...rows.map((row) => metricValue(row, "support")), 1);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    x: paddingLeft + ratio * plotWidth,
    label: `${Math.round(maxSupport * ratio)}`,
  }));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    y: plotBottom - ratio * plotHeight,
    label: ratio.toFixed(2),
  }));

  const points = rows.map((row) => {
    const support = metricValue(row, "support");
    const metric = metricValue(row, metricKey);
    const xRatio = maxSupport > 0 ? support / maxSupport : 0;
    const yRatio = Math.max(0, Math.min(1, metric));
    const radius = 4 + Math.sqrt(Math.max(0, xRatio)) * 10;
    const bandKey = resolveQualityBandKey(metric);
    return {
      classId: row.classId,
      x: paddingLeft + xRatio * plotWidth,
      y: plotBottom - yRatio * plotHeight,
      radius,
      fill: qualityBandColors.value[bandKey] || "#9ca3af",
      tooltip: (() => {
        const detailMetricKeys = ["precision", "recall", "f1"].filter((key) => key !== metricKey);
        const detailLines = detailMetricKeys.map(
          (key) => `${getMetricLabel(key)}: ${formatMetricValueForTooltip(key, metricValue(row, key))}`
        );
        return (
          `Class ${row.classId}\n` +
          `Intent: ${row.label}\n` +
          `Support: ${formatMetricValueForTooltip("support", support)}\n` +
          `${metricLabel}: ${formatMetricValueForTooltip(metricKey, metric)}` +
          (detailLines.length > 0 ? `\n${detailLines.join("\n")}` : "")
        );
      })(),
    };
  });

  return {
    width,
    height,
    paddingLeft,
    paddingRight,
    paddingTop,
    plotBottom,
    xTicks,
    yTicks,
    points,
  };
};

// primaryChart: Computed value derived from reactive state.
const primaryChart = computed(() => buildChart(sortedRows.value, chartSeries.value, showDenseClassTicks.value));
// bubbleChart: Computed value derived from reactive state.
const bubbleChart = computed(() =>
  buildBubbleChart(sortedRows.value, bubbleMetricKey.value, bubbleMetricLabel.value)
);
// primaryChartSvgStyle: Computed value derived from reactive state.
const primaryChartSvgStyle = computed(() => ({
  width: `${Math.max(760, Number(primaryChart.value?.width || 760))}px`,
  minWidth: `${Math.max(760, Number(primaryChart.value?.width || 760))}px`,
  height: `${Math.max(300, Number(primaryChart.value?.height || 300))}px`,
}));
// bubbleChartSvgStyle: Computed value derived from reactive state.
const bubbleChartSvgStyle = computed(() => ({
  width: `${Math.max(560, Number(bubbleChart.value?.width || 560))}px`,
  minWidth: `${Math.max(560, Number(bubbleChart.value?.width || 560))}px`,
  height: `${Math.max(280, Number(bubbleChart.value?.height || 280))}px`,
}));
</script>
