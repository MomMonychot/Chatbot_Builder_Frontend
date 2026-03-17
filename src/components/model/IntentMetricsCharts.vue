<!-- File: src/components/model/IntentMetricsCharts.vue | Purpose: IntentMetricsCharts reusable UI component. -->
<template>
  <section class="metrics-dashboard" v-if="rows.length > 0">
    <header v-if="showHeader" class="dash-header">
      <div>
        <h4>Performance Dashboard</h4>
      </div>
      <div class="dash-header-actions">
        <button type="button" class="dashboard-export-zip-btn" :disabled="isExportingDashboardZip"
          @click.stop="exportDashboardChartsZip">
          <i class="mdi mdi-folder-zip-outline" aria-hidden="true"></i>
          <span>{{ isExportingDashboardZip ? "Preparing ZIP..." : "Download Graphs ZIP" }}</span>
        </button>
      </div>
    </header>

    <section class="kpi-row">
      <article v-for="card in kpiCards" :key="card.label" class="kpi-card"
        :aria-label="`${card.label}: ${card.value}. ${card.hint}`">
        <p class="kpi-label">{{ card.label }}</p>
        <p class="kpi-value">{{ card.value }}</p>
        <span class="kpi-tooltip" role="tooltip">{{ card.hint }}</span>
      </article>
    </section>

    <section class="control-panel">
      <div class="controls-grid">
        <div class="control intent-search-control">
          <label for="intent-search-input">Intent / Search</label>
          <div ref="intentSearchBoxRef" class="intent-search-box">
            <span class="intent-search-icon" aria-hidden="true">
              <i class="mdi mdi-magnify"></i>
            </span>
            <input id="intent-search-input" v-model.trim="intentSearchTerm" type="text"
              placeholder="Search or select intent..." autocomplete="off" @focus="openIntentSuggestions"
              @input="handleIntentInput" @keydown.down.prevent="moveIntentSuggestion(1)"
              @keydown.up.prevent="moveIntentSuggestion(-1)" @keydown.enter.prevent="handleIntentEnter"
              @keydown.esc.prevent="closeIntentSuggestions" />
            <button v-if="intentSearchTerm" type="button" class="intent-search-clear" aria-label="Clear intent search"
              @click="clearIntentSearch">
              <i class="mdi mdi-close"></i>
            </button>
            <ul v-if="showIntentSuggestions && suggestedIntentOptions.length > 0" class="intent-suggestion-list"
              role="listbox">
              <li v-for="(option, index) in suggestedIntentOptions" :key="`intent-suggest-${option.value}`"
                class="intent-suggestion-item" :class="{ active: index === activeIntentSuggestionIndex }" role="option"
                :aria-selected="index === activeIntentSuggestionIndex"
                @mousedown.prevent="applyIntentSuggestion(option.label)">
                <span class="intent-suggestion-label">{{ option.label }}</span>
                <span class="intent-suggestion-meta">Class {{ option.value }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="control">
          <label for="metric-trigger" class="metric-label-row">
            <span>Metric</span>
            <button type="button" class="metric-mode-toggle" :class="{ active: isMetricMultiMode }"
              @click.stop="toggleMetricMultiMode">
              Multiple
            </button>
          </label>
          <div ref="metricDropdownRef" class="metric-select-dropdown">
            <div id="metric-trigger" class="metric-select-trigger" :class="{ open: isMetricMenuOpen }" role="button"
              tabindex="0" aria-haspopup="listbox" :aria-expanded="isMetricMenuOpen" @click.stop="toggleMetricMenu"
              @keydown.enter.prevent="toggleMetricMenu" @keydown.space.prevent="toggleMetricMenu">
              <div class="metric-chip-list">
                <span v-if="!isMetricMultiMode" class="metric-single-label">
                  {{ singleMetricLabel }}
                </span>
                <template v-else>
                  <span v-for="metricKey in selectedMetrics" :key="`metric-chip-${metricKey}`" class="metric-chip">
                    <span class="metric-chip-label">{{ getMetricLabel(metricKey) }}</span>
                    <button type="button" class="metric-chip-remove" :aria-label="`Remove ${getMetricLabel(metricKey)}`"
                      @mousedown.stop.prevent="removeMetric(metricKey)">
                      <i class="mdi mdi-close" aria-hidden="true"></i>
                    </button>
                  </span>
                </template>
              </div>

              <div class="metric-trigger-actions">
                <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
              </div>
            </div>

            <div v-if="isMetricMenuOpen" class="metric-select-menu" role="listbox"
              :aria-multiselectable="isMetricMultiMode ? 'true' : 'false'">
              <button v-for="option in metricOptions" :key="`metric-option-${option.value}`" type="button"
                class="metric-select-option" :class="{ disabled: isMetricOptionDisabled(option.value) }"
                :disabled="isMetricOptionDisabled(option.value)" :aria-selected="isMetricSelected(option.value)"
                @mousedown.stop.prevent="toggleMetricOption(option.value)">
                <span>{{ option.label }}</span>
                <i class="mdi mdi-check option-check" :class="{ visible: isMetricSelected(option.value) }"
                  aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="control">
          <label for="sort-trigger">Sort</label>
          <div ref="sortDropdownRef" class="filter-select-dropdown">
            <button id="sort-trigger" type="button" class="filter-select-trigger"
              :class="{ open: isSortMenuOpen, disabled: isSortControlDisabled }" :disabled="isSortControlDisabled"
              aria-haspopup="listbox" :aria-expanded="isSortMenuOpen" @click.stop="toggleSortMenu">
              <span>{{ selectedSortLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
            </button>

            <div v-if="isSortMenuOpen" class="filter-select-menu" role="listbox">
              <button v-for="option in sortOptions" :key="`sort-option-${option.value}`" type="button"
                class="filter-select-option" :aria-selected="option.value === sortMode"
                @mousedown.stop.prevent="selectSortOption(option.value)">
                <span>{{ option.label }}</span>
                <i class="mdi mdi-check option-check" :class="{ visible: option.value === sortMode }"
                  aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="control">
          <label for="focus-trigger">Focus</label>
          <div ref="focusDropdownRef" class="filter-select-dropdown">
            <button id="focus-trigger" type="button" class="filter-select-trigger"
              :class="{ open: isFocusMenuOpen, disabled: isFocusControlDisabled }" :disabled="isFocusControlDisabled"
              aria-haspopup="listbox" :aria-expanded="isFocusMenuOpen" @click.stop="toggleFocusMenu">
              <span>{{ selectedFocusLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
            </button>

            <div v-if="isFocusMenuOpen" class="filter-select-menu" role="listbox">
              <button v-for="option in focusOptions" :key="`focus-option-${option.value}`" type="button"
                class="filter-select-option" :aria-selected="option.value === focusMode"
                @mousedown.stop.prevent="selectFocusOption(option.value)">
                <span>{{ option.label }}</span>
                <i class="mdi mdi-check option-check" :class="{ visible: option.value === focusMode }"
                  aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <div v-if="!showHeader" class="control control-export">
          <label for="dashboard-export-inline">Export</label>
          <button id="dashboard-export-inline" type="button" class="dashboard-export-zip-btn inline-control-btn"
            :disabled="isExportingDashboardZip" @click.stop="exportDashboardChartsZip">
            <i class="mdi mdi-folder-zip-outline" aria-hidden="true"></i>
            <span>{{ isExportingDashboardZip ? "Preparing ZIP..." : "Download ZIP" }}</span>
          </button>
        </div>

      </div>
    </section>

    <section class="distribution-grid">
      <article class="chart-card primary-chart-card">
        <div class="chart-card-header">
          <div class="chart-card-title-row">
            <h5>{{ distributionTitle }}</h5>
            <button type="button" class="chart-export-button" aria-label="Export intent distribution chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('primary')">
              <i class="mdi mdi-export-variant" aria-hidden="true"></i>
            </button>
          </div>
          <div v-if="showMetricLegend" class="metric-series-legend">
            <span v-for="item in metricLegendItems" :key="`metric-legend-${item.key}`" class="metric-series-item">
              <span class="metric-series-dot" :style="{ backgroundColor: item.color }"></span>
              <span>{{ item.label }}</span>
            </span>
          </div>
        </div>
        <div class="chart-wrapper">
          <svg ref="primaryChartSvgRef" class="metrics-chart-svg"
            :viewBox="`0 0 ${primaryChart.width} ${primaryChart.height}`" :style="primaryChartSvgStyle"
            :preserveAspectRatio="isMultiMetricMode ? 'xMinYMin meet' : 'xMidYMid meet'" role="img"
            :aria-label="`${distributionTitle} chart`">
            <g v-for="grid in primaryChart.yTicks" :key="`primary-grid-${grid.ratio}`">
              <line :x1="primaryChart.paddingLeft" :x2="primaryChart.width - primaryChart.paddingRight" :y1="grid.y"
                :y2="grid.y" class="chart-gridline" />
              <text :x="6" :y="grid.y + 3" class="chart-y-tick">{{ grid.label }}</text>
            </g>

            <line :x1="primaryChart.paddingLeft" :x2="primaryChart.width - primaryChart.paddingRight"
              :y1="primaryChart.plotBottom" :y2="primaryChart.plotBottom" class="chart-axis" />

            <g v-for="bar in primaryChart.bars" :key="`primary-${bar.classId}-${bar.metricKey}`">
              <rect :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" class="chart-bar"
                :style="{ fill: bar.fill }" rx="3" @mouseenter="setHoveredBarInfo(bar.tooltip, $event)"
                @mousemove="moveHoveredBarInfo($event)" @mouseleave="clearHoveredBarInfo"></rect>
            </g>

            <g v-for="tick in primaryChart.ticks" :key="`primary-tick-${tick.index}`">
              <text :x="tick.x" :y="primaryChart.height - 10"
                :class="['chart-tick', { 'chart-tick-small': tick.small }]">
                {{ tick.label }}
              </text>
            </g>
          </svg>
          <div v-if="hoveredBarInfo" class="chart-hover-popup"
            :style="{ left: `${hoveredBarInfoX}px`, top: `${hoveredBarInfoY}px` }">
            {{ hoveredBarInfo }}
          </div>
        </div>
      </article>

      <article v-if="showSecondaryCharts" class="chart-card">
        <div class="chart-card-header">
          <div class="chart-card-title-row">
            <h5>{{ bubbleTitle }}</h5>
            <button type="button" class="chart-export-button" aria-label="Export support vs metric chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('bubble')">
              <i class="mdi mdi-export-variant" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="chart-wrapper">
          <svg ref="bubbleChartSvgRef" class="metrics-chart-svg bubble-chart-svg"
            :viewBox="`0 0 ${bubbleChart.width} ${bubbleChart.height}`" :style="bubbleChartSvgStyle" role="img"
            :aria-label="`${bubbleTitle} chart`">
            <g v-for="tick in bubbleChart.xTicks" :key="`bubble-x-grid-${tick.ratio}`">
              <line :x1="tick.x" :x2="tick.x" :y1="bubbleChart.paddingTop" :y2="bubbleChart.plotBottom"
                class="chart-gridline chart-gridline-vertical" />
              <text :x="tick.x" :y="bubbleChart.height - 10" class="chart-tick">
                {{ tick.label }}
              </text>
            </g>

            <g v-for="tick in bubbleChart.yTicks" :key="`bubble-y-grid-${tick.ratio}`">
              <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.width - bubbleChart.paddingRight" :y1="tick.y"
                :y2="tick.y" class="chart-gridline" />
              <text :x="6" :y="tick.y + 3" class="chart-y-tick">{{ tick.label }}</text>
            </g>

            <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.width - bubbleChart.paddingRight"
              :y1="bubbleChart.plotBottom" :y2="bubbleChart.plotBottom" class="chart-axis" />

            <line :x1="bubbleChart.paddingLeft" :x2="bubbleChart.paddingLeft" :y1="bubbleChart.paddingTop"
              :y2="bubbleChart.plotBottom" class="chart-axis" />

            <g v-for="point in bubbleChart.points" :key="`bubble-point-${point.classId}`">
              <circle :cx="point.x" :cy="point.y" :r="point.radius" class="bubble-point" :style="{ fill: point.fill }"
                @mouseenter="setHoveredBarInfo(point.tooltip, $event)" @mousemove="moveHoveredBarInfo($event)"
                @mouseleave="clearHoveredBarInfo" />
            </g>
          </svg>
          <div v-if="hoveredBarInfo" class="chart-hover-popup"
            :style="{ left: `${hoveredBarInfoX}px`, top: `${hoveredBarInfoY}px` }">
            {{ hoveredBarInfo }}
          </div>
        </div>
      </article>

      <article v-if="showQualityChart" class="chart-card quality-distribution-card">
        <div class="chart-card-header">
          <div class="chart-card-title-row">
            <h5>{{ qualityTitle }}</h5>
            <button type="button" class="chart-export-button" aria-label="Export quality distribution chart as PNG"
              data-tooltip="Export PNG" @click.stop="exportChart('quality')">
              <i class="mdi mdi-export-variant" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="quality-wrap">
          <div class="quality-pie-layout">
            <div class="quality-pie-frame">
              <svg ref="qualityChartSvgRef" class="quality-pie-chart" viewBox="0 0 200 200" role="img"
                :aria-label="`${qualityTitle} pie chart`">
                <template v-if="qualityPieSegments.length > 0">
                  <g v-for="segment in qualityPieSegments" :key="`pie-segment-${segment.key}`">
                    <circle v-if="segment.fullCircle" class="quality-pie-segment" cx="100" cy="100" r="88"
                      :fill="segment.color" :style="segment.style"
                      @mouseenter="setHoveredQualityInfo(segment.tooltip, $event)"
                      @mousemove="moveHoveredQualityInfo($event)" @mouseleave="clearHoveredQualityInfo"></circle>
                    <path v-else class="quality-pie-segment" :d="segment.d" :fill="segment.color" :style="segment.style"
                      stroke="#ffffff" stroke-width="1.2" @mouseenter="setHoveredQualityInfo(segment.tooltip, $event)"
                      @mousemove="moveHoveredQualityInfo($event)" @mouseleave="clearHoveredQualityInfo"></path>
                  </g>
                </template>
                <circle v-else cx="100" cy="100" r="88" fill="#e5e7eb"></circle>
              </svg>
              <div v-if="hoveredQualityInfo" class="quality-hover-popup"
                :style="{ left: `${hoveredQualityInfoX}px`, top: `${hoveredQualityInfoY}px` }">
                {{ hoveredQualityInfo }}
              </div>
            </div>

            <div class="quality-legend">
              <div v-for="band in qualityLegendBands" :key="`legend-${band.key}`" class="quality-legend-item">
                <span class="quality-dot" :style="{ backgroundColor: qualityBandColors[band.key] }"></span>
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
import { downloadBlob } from "../../composables/fileDownload";
import { useClickOutside } from "../../composables/useClickOutside";
import { createStoredZipBlob } from "../../composables/zipBlob";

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
  textNode.setAttribute("font-family", "'NotoSans_Regular','mef1','Arial',sans-serif");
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

  const point = bubbleDetailPoint.value;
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
      const x = groupStartX + seriesIndex * (barWidth + groupGap);
      const y = plotBottom - barHeight;
      return {
        classId: item.classId,
        metricKey: metricSeries.metricKey,
        x,
        y,
        width: barWidth,
        height: barHeight,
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

<style scoped>
.metrics-dashboard {
  --dash-surface: #ffffff;
  --dash-surface-soft: #f8fbf9;
  --dash-border: #d5e3d9;
  --dash-primary: #166534;
  --dash-gold: #f1c259;
  --dash-text: #0f172a;
  --dash-muted: #5b6572;
  margin-bottom: 16px;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.dash-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e1e9e3;
}

.dash-header h4 {
  margin: 0;
  font-size: 1.08rem;
  color: var(--dash-primary);
  font-weight: 800;
}

.dash-header-actions {
  display: inline-flex;
  align-items: center;
}

.dashboard-export-zip-btn {
  min-height: 34px;
  border: 1px solid #cfdcd4;
  border-radius: 8px;
  background: #ffffff;
  color: #166534;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.dashboard-export-zip-btn:hover:not(:disabled) {
  border-color: #166534;
  background: #eef7f1;
}

.dashboard-export-zip-btn:disabled {
  opacity: 0.65;
  cursor: wait;
}

.dashboard-export-zip-btn i {
  font-size: 16px;
  line-height: 1;
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.kpi-card {
  border: 1px solid #d7e3db;
  background: #ffffff;
  border-radius: 12px;
  padding: 12px 14px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
  cursor: default;
  position: relative;
  z-index: 1;
  transform-origin: center center;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.kpi-card:hover,
.kpi-card:focus-within {
  transform: scale(1.02);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.kpi-tooltip {
  position: absolute;
  left: 0;
  top: calc(100% + 8px);
  min-width: 230px;
  max-width: 300px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.94);
  color: #ffffff;
  font-size: 0.74rem;
  line-height: 1.35;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.25);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-3px);
  transition: opacity 0.05s ease, transform 0.05s ease;
  z-index: 40;
}

.kpi-card:hover .kpi-tooltip,
.kpi-card:focus-within .kpi-tooltip {
  opacity: 1;
  transform: translateY(0);
}

.kpi-label {
  margin: 0 0 6px;
  color: var(--dash-muted);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.kpi-value {
  margin: 0;
  color: var(--dash-text);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.15;
}

.control-panel {
  border: 1px solid #d7e3db;
  border-radius: 12px;
  background: #f8fbf9;
  padding: 12px;
  margin-bottom: 14px;
}

.controls-grid {
  display: grid;
  grid-template-columns:
    minmax(320px, 2.35fr) minmax(170px, 1fr) minmax(160px, 0.95fr) minmax(160px, 0.95fr) minmax(150px, 0.9fr);
  gap: 12px;
  align-items: start;
}

.control-export .dashboard-export-zip-btn.inline-control-btn {
  width: 100%;
  height: 38px;
  min-height: 38px;
  justify-content: center;
}

.distribution-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}

.primary-chart-card {
  grid-column: 1 / -1;
}

.intent-search-control {
  min-width: 0;
}

.intent-search-box {
  position: relative;
  width: 100%;
}

.control .intent-search-box input {
  padding-left: 34px;
  padding-right: 34px;
}

.intent-search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  font-size: 17px;
  line-height: 1;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.intent-search-icon i {
  font-size: inherit;
  line-height: 1;
}

.intent-search-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 999px;
  color: #6b7280;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.intent-search-clear:hover {
  background: #eef2f7;
  color: #374151;
}

.intent-suggestion-list {
  list-style: none;
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  margin: 0;
  padding: 6px;
  border: 1px solid #d7e3db;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.1);
  z-index: 15;
  max-height: 300px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #9ca3af transparent;
}

.intent-suggestion-list::-webkit-scrollbar {
  width: 6px;
}

.intent-suggestion-list::-webkit-scrollbar-track {
  background: transparent;
}

.intent-suggestion-list::-webkit-scrollbar-thumb {
  background: #9ca3af;
  border-radius: 999px;
}

.intent-suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.intent-suggestion-item:hover,
.intent-suggestion-item.active {
  background: #eaf6ee;
}

.intent-suggestion-label {
  color: #1f2937;
  font-size: 0.88rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.intent-suggestion-meta {
  color: #6b7280;
  font-size: 0.76rem;
  white-space: nowrap;
}

.control {
  min-width: 0;
  display: grid;
  grid-template-rows: 24px 38px;
  gap: 6px;
}

.control label {
  margin: 0;
  min-height: 24px;
  display: inline-flex;
  align-items: center;
  font-size: 0.77rem;
  color: var(--dash-muted);
  font-weight: 600;
}

.metric-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 24px;
}

.metric-mode-toggle {
  border: 1px solid #cfdcd4;
  background: #ffffff;
  color: #4b5563;
  border-radius: 999px;
  min-height: 24px;
  padding: 0 10px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  line-height: 1;
}

.metric-mode-toggle.active {
  background: #166534;
  color: #ffffff;
  border-color: #166534;
}

.control input,
.control select {
  width: 100%;
  height: 38px;
  border: 1px solid #cfdcd4;
  border-radius: 8px;
  padding: 0 11px;
  font-size: 0.9rem;
  color: var(--dash-text);
  background: #fff;
  box-sizing: border-box;
}

.control input:focus,
.control select:focus {
  outline: none;
  border-color: var(--dash-primary);
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.13);
}

.metric-select-dropdown {
  position: relative;
  width: 100%;
}

.metric-select-trigger {
  width: 100%;
  height: 38px;
  border: 1px solid #cfdcd4;
  border-radius: 8px;
  background: #fff;
  color: var(--dash-text);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 10px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  box-sizing: border-box;
}

.metric-select-trigger.open {
  border-color: var(--dash-primary);
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.13);
}

.metric-chip-list {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
}

.metric-chip-list::-webkit-scrollbar {
  height: 4px;
}

.metric-chip-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}

.metric-single-label {
  font-size: 0.9rem;
  font-weight: 400;
  color: #1f2937;
  white-space: nowrap;
}

.metric-select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  border: 1px solid #d7e3db;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.1);
  padding: 6px;
  z-index: 18;
}

.metric-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: none;
  flex: 0 0 auto;
  border: 1px solid #d7e3db;
  background: #f8fbf9;
  color: #1f2937;
  border-radius: 999px;
  padding: 2px 6px 2px 8px;
}

.metric-chip-label {
  font-size: 0.76rem;
  white-space: nowrap;
}

.metric-chip-remove {
  width: 16px;
  height: 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #6b7280;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.metric-chip-remove:hover {
  background: #e2e8f0;
  color: #1f2937;
}

.metric-chip-remove i {
  font-size: 12px;
  line-height: 1;
}

.metric-trigger-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  padding-top: 1px;
}

.metric-select-option {
  width: 100%;
  border: none;
  background: transparent;
  border-radius: 8px;
  padding: 7px 10px;
  text-align: left;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #1f2937;
  font-size: 0.82rem;
  cursor: pointer;
}

.metric-select-option:hover {
  background: #eaf6ee;
}

.metric-select-option:disabled,
.metric-select-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: transparent;
}

.metric-select-option[aria-selected="true"] {
  background: #f1f8f4;
}

.option-check {
  opacity: 0;
  color: var(--dash-primary);
  font-size: 16px;
}

.option-check.visible {
  opacity: 1;
}

.filter-select-dropdown {
  position: relative;
  width: 100%;
}

.filter-select-trigger {
  width: 100%;
  height: 38px;
  border: 1px solid #cfdcd4;
  border-radius: 8px;
  background: #fff;
  color: var(--dash-text);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 11px;
  font-size: 0.88rem;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.filter-select-trigger:disabled,
.filter-select-trigger.disabled {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #9ca3af;
  cursor: not-allowed;
  box-shadow: none;
}

.filter-select-trigger.open {
  border-color: var(--dash-primary);
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.13);
}

.filter-select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  border: 1px solid #d7e3db;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.1);
  padding: 6px;
  z-index: 18;
}

.filter-select-option {
  width: 100%;
  border: none;
  background: transparent;
  border-radius: 8px;
  padding: 7px 10px;
  text-align: left;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #1f2937;
  font-size: 0.82rem;
  cursor: pointer;
}

.filter-select-option:hover {
  background: #eaf6ee;
}

.filter-select-option[aria-selected="true"] {
  background: #f1f8f4;
}

.chart-card {
  border: 1px solid #d7e3db;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  overflow: visible;
}

.quality-distribution-card {
  overflow: visible;
}

.chart-card-header {
  padding: 11px 14px 8px;
  border-bottom: 1px solid #e7eee9;
  background: #f8fbf9;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chart-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.chart-card-header h5 {
  margin: 0;
  color: #14532d;
  font-size: 0.93rem;
}

.chart-export-button {
  width: 32px;
  height: 32px;
  border: 1px solid #cfdcd4;
  border-radius: 8px;
  background: #ffffff;
  color: #166534;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.chart-export-button:hover {
  border-color: #166534;
  background: #eef7f1;
}

.chart-export-button i {
  font-size: 16px;
  line-height: 1;
}

.chart-export-button[data-tooltip]:hover::after,
.chart-export-button[data-tooltip]:focus-visible::after {
  content: attr(data-tooltip);
  position: absolute;
  left: 50%;
  bottom: calc(100% + 8px);
  transform: translateX(-50%);
  background: #111827;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  padding: 6px 8px;
  border-radius: 6px;
  pointer-events: none;
  z-index: 80;
}

.metric-series-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.metric-series-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  color: #334155;
}

.metric-series-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
}

.chart-wrapper {
  min-height: 0;
  padding: 8px 10px 8px;
  position: relative;
  overflow-x: auto;
  overflow-y: visible;
}

.metrics-chart-svg {
  display: block;
}

.bubble-chart-svg {
  min-width: 560px;
}

.chart-axis {
  stroke: #8ea292;
  stroke-width: 1;
}

.chart-gridline {
  stroke: #e8efea;
  stroke-width: 1;
}

.chart-gridline-vertical {
  stroke-dasharray: 3 3;
}

.chart-y-tick {
  font-size: 9px;
  fill: #6b7280;
}

.chart-bar {
  cursor: pointer;
  transition: opacity 0.18s ease;
}

.chart-bar:hover {
  opacity: 0.82;
}

.bubble-point {
  cursor: pointer;
  opacity: 0.85;
  stroke: #ffffff;
  stroke-width: 1;
  transform-origin: center center;
  transform-box: fill-box;
  transition: transform 0.08s ease, opacity 0.08s ease;
}

.bubble-point:hover {
  opacity: 1;
  transform: scale(1.28);
  stroke-width: 1.6;
}

.chart-tick {
  font-size: 10px;
  fill: #4b5563;
  text-anchor: middle;
}

.chart-tick-small {
  font-size: 8px;
}

.chart-hover-popup {
  position: fixed;
  transform: translate(-50%, -120%);
  background: rgba(15, 23, 42, 0.92);
  color: #ffffff;
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 0.72rem;
  line-height: 1.25;
  white-space: pre-line;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.2);
  pointer-events: none;
  z-index: 5;
}

.quality-wrap {
  padding: 12px;
}

.quality-pie-layout {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.quality-pie-frame {
  width: 200px;
  height: 200px;
  position: relative;
}

.quality-pie-chart {
  width: 100%;
  height: 100%;
  display: block;
}

.quality-pie-segment {
  cursor: pointer;
  transition: transform 0.14s ease-in-out, opacity 0.08s ease-in-out, filter 0.08s ease-in-out;
  transform-origin: center center;
  transform-box: fill-box;
}

.quality-pie-segment:hover {
  transform: translate(var(--slice-dx, 0px), var(--slice-dy, 0px)) scale(1.06);
  filter: brightness(1.05);
  opacity: 1;
}

.quality-hover-popup {
  position: fixed;
  transform: translate(-50%, -120%);
  background: rgba(15, 23, 42, 0.92);
  color: #ffffff;
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 0.72rem;
  line-height: 1.25;
  white-space: nowrap;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.2);
  pointer-events: none;
  z-index: 5;
}

.quality-legend {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: nowrap;
  overflow-x: auto;
  white-space: nowrap;
  padding-bottom: 2px;
}

.quality-legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  flex: 0 0 auto;
  color: #334155;
}

.quality-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  display: inline-block;
}

@media (max-width: 1200px) {
  .kpi-row {
    grid-template-columns: repeat(3, minmax(120px, 1fr));
  }

  .controls-grid {
    grid-template-columns: repeat(2, minmax(150px, 1fr));
  }

  .intent-search-control {
    grid-column: span 2;
  }
}

@media (max-width: 900px) {
  .kpi-row {
    grid-template-columns: repeat(2, minmax(120px, 1fr));
  }

  .distribution-grid {
    grid-template-columns: 1fr;
  }

  .quality-pie-layout {
    align-items: flex-start;
  }

  .quality-legend {
    justify-content: flex-start;
  }
}

@media (max-width: 680px) {
  .dash-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .kpi-row,
  .controls-grid {
    grid-template-columns: 1fr;
  }

  .intent-search-control {
    grid-column: auto;
  }
}
</style>
