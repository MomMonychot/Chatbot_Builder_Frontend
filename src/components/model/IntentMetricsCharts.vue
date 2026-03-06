<template>
  <section class="metrics-dashboard" v-if="rows.length > 0">
    <header v-if="showHeader" class="dash-header">
      <div>
        <h4>Performance Dashboard</h4>
      </div>
    </header>

    <section class="kpi-row">
      <article v-for="card in kpiCards" :key="card.label" class="kpi-card">
        <p class="kpi-label">{{ card.label }}</p>
        <p class="kpi-value">{{ card.value }}</p>
      </article>
    </section>

    <section class="control-panel">
      <div class="chart-tabs" role="tablist" aria-label="Metric chart view">
        <button
          class="tab-btn"
          :class="{ active: activeChart === 'distribution' }"
          type="button"
          role="tab"
          aria-selected="activeChart === 'distribution'"
          @click="activeChart = 'distribution'"
        >
          Distribution
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeChart === 'metric' }"
          type="button"
          role="tab"
          aria-selected="activeChart === 'metric'"
          @click="activeChart = 'metric'"
        >
          Metric
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeChart === 'quality' }"
          type="button"
          role="tab"
          aria-selected="activeChart === 'quality'"
          @click="activeChart = 'quality'"
        >
          Quality
        </button>
      </div>

      <div class="controls-grid">
        <div class="control">
          <label for="intent-select">Intent</label>
          <select id="intent-select" v-model="selectedIntentId">
            <option value="all">All intents</option>
            <option v-for="option in intentOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="control search-control">
          <label for="intent-search-input">Search</label>
          <input
            id="intent-search-input"
            v-model.trim="searchTerm"
            type="text"
            placeholder="Search intent name..."
          />
        </div>

        <div class="control">
          <label for="metric-select">Metric</label>
          <select id="metric-select" v-model="selectedMetric" :disabled="activeChart !== 'metric'">
            <option value="f1">F1-Score</option>
            <option value="precision">Precision</option>
            <option value="recall">Recall</option>
            <option value="support">Support</option>
          </select>
        </div>

        <div class="control">
          <label for="sort-select">Sort</label>
          <select id="sort-select" v-model="sortMode">
            <option value="class">Class ID</option>
            <option value="support_desc">Support (high to low)</option>
            <option value="metric_desc">{{ metricLabel }} (high to low)</option>
            <option value="metric_asc">{{ metricLabel }} (low to high)</option>
          </select>
        </div>

        <div class="control">
          <label for="slice-select">Slice</label>
          <select id="slice-select" v-model.number="sliceLimit">
            <option :value="0">All intents</option>
            <option :value="20">Top 20</option>
            <option :value="30">Top 30</option>
            <option :value="50">Top 50</option>
            <option :value="100">Top 100</option>
          </select>
        </div>
      </div>
    </section>

    <article class="chart-card" v-if="activeChart === 'distribution'">
      <div class="chart-card-header">
        <h5>Intent Distribution (Support)</h5>
      </div>
      <div class="chart-wrapper">
        <svg
          class="metrics-chart-svg"
          :viewBox="`0 0 ${supportChart.width} ${supportChart.height}`"
          role="img"
          aria-label="Intent support distribution chart"
        >
          <g v-for="grid in supportChart.yTicks" :key="`support-grid-${grid.ratio}`">
            <line
              :x1="supportChart.paddingLeft"
              :x2="supportChart.width - supportChart.paddingRight"
              :y1="grid.y"
              :y2="grid.y"
              class="chart-gridline"
            />
            <text :x="6" :y="grid.y + 3" class="chart-y-tick">{{ grid.label }}</text>
          </g>

          <line
            :x1="supportChart.paddingLeft"
            :x2="supportChart.width - supportChart.paddingRight"
            :y1="supportChart.plotBottom"
            :y2="supportChart.plotBottom"
            class="chart-axis"
          />

          <g v-for="bar in supportChart.bars" :key="`support-${bar.classId}`">
            <rect
              :x="bar.x"
              :y="bar.y"
              :width="bar.width"
              :height="bar.height"
              class="chart-bar support-bar"
              rx="3"
            >
              <title>{{ bar.tooltip }}</title>
            </rect>
          </g>

          <g v-for="tick in supportChart.ticks" :key="`support-tick-${tick.index}`">
            <text :x="tick.x" :y="supportChart.height - 10" class="chart-tick">{{ tick.label }}</text>
          </g>
        </svg>
      </div>
    </article>

    <article class="chart-card" v-else-if="activeChart === 'metric'">
      <div class="chart-card-header">
        <h5>{{ metricLabel }} by Intent Class ID</h5>
      </div>
      <div class="chart-wrapper">
        <svg
          class="metrics-chart-svg"
          :viewBox="`0 0 ${metricChart.width} ${metricChart.height}`"
          role="img"
          :aria-label="`${metricLabel} by intent class chart`"
        >
          <g v-for="grid in metricChart.yTicks" :key="`metric-grid-${grid.ratio}`">
            <line
              :x1="metricChart.paddingLeft"
              :x2="metricChart.width - metricChart.paddingRight"
              :y1="grid.y"
              :y2="grid.y"
              class="chart-gridline"
            />
            <text :x="6" :y="grid.y + 3" class="chart-y-tick">{{ grid.label }}</text>
          </g>

          <line
            :x1="metricChart.paddingLeft"
            :x2="metricChart.width - metricChart.paddingRight"
            :y1="metricChart.plotBottom"
            :y2="metricChart.plotBottom"
            class="chart-axis"
          />

          <g v-for="bar in metricChart.bars" :key="`metric-${bar.classId}`">
            <rect
              :x="bar.x"
              :y="bar.y"
              :width="bar.width"
              :height="bar.height"
              class="chart-bar metric-bar"
              rx="3"
            >
              <title>{{ bar.tooltip }}</title>
            </rect>
          </g>

          <g v-for="tick in metricChart.ticks" :key="`metric-tick-${tick.index}`">
            <text :x="tick.x" :y="metricChart.height - 10" class="chart-tick">{{ tick.label }}</text>
          </g>
        </svg>
      </div>
    </article>

    <article class="chart-card" v-else>
      <div class="chart-card-header">
        <h5>F1 Quality Distribution</h5>
      </div>
      <div class="quality-wrap">
        <div class="quality-stack">
          <div
            v-for="band in f1QualityBands"
            :key="band.key"
            class="quality-segment"
            :class="`band-${band.key}`"
            :style="{ width: `${band.share}%` }"
            :title="`${band.label}: ${band.count} intents (${band.share.toFixed(2)}%)`"
          ></div>
        </div>
        <div class="quality-legend">
          <div v-for="band in f1QualityBands" :key="`legend-${band.key}`" class="quality-legend-item">
            <span class="quality-dot" :class="`band-${band.key}`"></span>
            <span>{{ band.label }}: {{ band.count }}</span>
          </div>
        </div>
      </div>
    </article>

    <details class="intent-id-map">
      <summary>Intent ID Mapping (Current View)</summary>
      <div class="intent-id-map-list">
        <div v-for="item in visibleRows" :key="`id-map-${item.classId}`" class="intent-id-map-item">
          <span class="intent-id">{{ item.classId }}</span>
          <span class="intent-name">{{ item.label }}</span>
        </div>
      </div>
    </details>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";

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

const searchTerm = ref("");
const selectedMetric = ref("f1");
const sortMode = ref("class");
const sliceLimit = ref(0);
const selectedIntentId = ref("all");
const activeChart = ref("metric");

const metricLabel = computed(() => {
  if (selectedMetric.value === "precision") return "Precision";
  if (selectedMetric.value === "recall") return "Recall";
  if (selectedMetric.value === "support") return "Support";
  return "F1-Score";
});

const metricValue = (row, metricKey) => {
  const value = Number(row?.[metricKey] ?? 0);
  return Number.isFinite(value) ? value : 0;
};

const formatPercent = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "N/A";
  }
  return `${(num * 100).toFixed(2)}%`;
};

const formatCount = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return "N/A";
  }
  return num.toLocaleString();
};

const intentOptions = computed(() =>
  props.rows
    .slice()
    .sort((a, b) => Number(a.classId) - Number(b.classId))
    .map((row) => ({
      value: String(row.classId),
      label: String(row.label || ""),
    }))
);

const filteredRows = computed(() => {
  let data = props.rows.slice();

  if (selectedIntentId.value !== "all") {
    const targetClassId = Number(selectedIntentId.value);
    data = data.filter((row) => Number(row.classId) === targetClassId);
  }

  const query = searchTerm.value.toLowerCase();
  if (!query) {
    return data;
  }

  return data.filter((row) => String(row.label || "").toLowerCase().includes(query));
});

const sortedRows = computed(() => {
  const data = filteredRows.value.slice();
  switch (sortMode.value) {
    case "support_desc":
      return data.sort((a, b) => metricValue(b, "support") - metricValue(a, "support"));
    case "metric_desc":
      return data.sort((a, b) => metricValue(b, selectedMetric.value) - metricValue(a, selectedMetric.value));
    case "metric_asc":
      return data.sort((a, b) => metricValue(a, selectedMetric.value) - metricValue(b, selectedMetric.value));
    case "class":
    default:
      return data.sort((a, b) => Number(a.classId) - Number(b.classId));
  }
});

const visibleRows = computed(() => {
  if (!sliceLimit.value || sliceLimit.value <= 0) {
    return sortedRows.value;
  }
  return sortedRows.value.slice(0, sliceLimit.value);
});

const kpiCards = computed(() => [
  {
    label: "Accuracy",
    value: formatPercent(props.overview?.accuracy),
  },
  {
    label: "Macro F1",
    value: formatPercent(props.overview?.macroF1),
  },
  {
    label: "Weighted F1",
    value: formatPercent(props.overview?.weightedF1),
  },
  {
    label: "Total Samples",
    value: formatCount(props.overview?.totalSamples),
  },
  {
    label: "Low-F1 Intents",
    value: formatCount(props.overview?.lowF1Count),
  },
]);

const f1QualityBands = computed(() => {
  const baseRows = filteredRows.value.length > 0 ? filteredRows.value : [];
  const total = baseRows.length || 1;
  const counts = {
    excellent: 0,
    good: 0,
    fair: 0,
    low: 0,
  };

  baseRows.forEach((row) => {
    const f1 = metricValue(row, "f1");
    if (f1 >= 0.9) {
      counts.excellent += 1;
      return;
    }
    if (f1 >= 0.8) {
      counts.good += 1;
      return;
    }
    if (f1 >= 0.7) {
      counts.fair += 1;
      return;
    }
    counts.low += 1;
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

const buildChart = (rows, valueKey, labelText) => {
  const total = rows.length;
  const width = Math.max(560, total * 20 + 110);
  const height = 280;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 46;
  const plotWidth = Math.max(80, width - paddingLeft - paddingRight);
  const plotHeight = Math.max(60, height - paddingTop - paddingBottom);
  const plotBottom = paddingTop + plotHeight;

  if (total === 0) {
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

  const maxValue = Math.max(...rows.map((item) => metricValue(item, valueKey)), 1);
  const slot = plotWidth / total;
  const barWidth = Math.max(6, Math.min(16, slot * 0.72));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const y = plotBottom - ratio * plotHeight;
    const rawValue = maxValue * ratio;
    const label = valueKey === "support" ? `${Math.round(rawValue)}` : rawValue.toFixed(2);
    return {
      ratio,
      y,
      label,
    };
  });

  const bars = rows.map((item, index) => {
    const raw = metricValue(item, valueKey);
    const ratio = raw / maxValue;
    const barHeight = Math.max(1, ratio * plotHeight);
    const x = paddingLeft + index * slot + (slot - barWidth) / 2;
    const y = plotBottom - barHeight;
    const normalized = typeof raw === "number" ? raw.toFixed(valueKey === "support" ? 0 : 3) : String(raw);
    const primaryValueLine =
      valueKey === "support" ? `Support: ${normalized}` : `${labelText}: ${normalized}`;
    const supportLine = valueKey === "support" ? "" : `\nSupport: ${metricValue(item, "support")}`;

    return {
      classId: item.classId,
      x,
      y,
      width: barWidth,
      height: barHeight,
      tooltip:
        `Class ${item.classId}\n` +
        `Intent: ${item.label}\n` +
        `${primaryValueLine}` +
        `${supportLine}\n` +
        `Precision: ${metricValue(item, "precision").toFixed(3)}\n` +
        `Recall: ${metricValue(item, "recall").toFixed(3)}\n` +
        `F1-Score: ${metricValue(item, "f1").toFixed(3)}`,
    };
  });

  const labelStep = total > 60 ? 10 : total > 40 ? 6 : total > 24 ? 4 : total > 12 ? 2 : 1;
  const ticks = rows
    .map((item, index) => ({ item, index }))
    .filter(({ index }) => index % labelStep === 0 || index === total - 1)
    .map(({ item, index }) => ({
      index,
      x: paddingLeft + index * slot + slot / 2,
      label: String(item.classId),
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

const supportChart = computed(() => buildChart(visibleRows.value, "support", "Support"));
const metricChart = computed(() => buildChart(visibleRows.value, selectedMetric.value, metricLabel.value));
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

.kpi-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.kpi-card {
  border: 1px solid var(--dash-border);
  background: var(--dash-surface-soft);
  border-radius: 12px;
  padding: 10px 12px;
}

.kpi-label {
  margin: 0;
  color: var(--dash-muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.kpi-value {
  margin: 4px 0 0;
  color: var(--dash-text);
  font-size: 1.02rem;
  font-weight: 700;
}

.control-panel {
  border: 1px solid #dde7df;
  border-radius: 12px;
  background: #fff;
  padding: 11px;
  margin-bottom: 12px;
}

.chart-tabs {
  display: inline-flex;
  gap: 6px;
  border: 1px solid #dce5df;
  border-radius: 10px;
  padding: 4px;
  background: #f7faf8;
  margin-bottom: 10px;
}

.tab-btn {
  border: none;
  background: transparent;
  color: #374151;
  padding: 7px 11px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: #eaf6ee;
  color: var(--dash-primary);
  box-shadow: inset 0 0 0 1px #cce0d2;
}

.controls-grid {
  display: grid;
  grid-template-columns: minmax(180px, 1.25fr) minmax(220px, 1.7fr) repeat(3, minmax(120px, 1fr));
  gap: 10px;
}

.control {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.control label {
  font-size: 0.77rem;
  color: var(--dash-muted);
  font-weight: 600;
}

.control input,
.control select {
  height: 36px;
  border: 1px solid #d2ded6;
  border-radius: 8px;
  padding: 0 10px;
  font-size: 0.9rem;
  color: var(--dash-text);
  background: #fff;
}

.control input:focus,
.control select:focus {
  outline: none;
  border-color: var(--dash-primary);
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.13);
}

.chart-card {
  border: 1px solid var(--dash-border);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
  overflow-x: auto;
}

.chart-card-header {
  padding: 10px 12px 6px;
  border-bottom: 1px solid #e7eee9;
  background: linear-gradient(180deg, #f8fcf9 0%, #ffffff 100%);
}

.chart-card-header h5 {
  margin: 0;
  color: #14532d;
  font-size: 0.95rem;
}

.chart-wrapper {
  min-height: 280px;
  padding: 8px 10px 8px;
}

.metrics-chart-svg {
  width: 100%;
  min-width: 560px;
  height: 260px;
  display: block;
}

.chart-axis {
  stroke: #8ea292;
  stroke-width: 1;
}

.chart-gridline {
  stroke: #e8efea;
  stroke-width: 1;
}

.chart-y-tick {
  font-size: 9px;
  fill: #6b7280;
}

.chart-bar {
  transition: opacity 0.18s ease;
}

.chart-bar:hover {
  opacity: 0.82;
}

.support-bar {
  fill: #1a7f43;
}

.metric-bar {
  fill: #b8841f;
}

.chart-tick {
  font-size: 10px;
  fill: #4b5563;
  text-anchor: middle;
}

.quality-wrap {
  padding: 12px;
}

.quality-stack {
  width: 100%;
  height: 14px;
  border-radius: 999px;
  overflow: hidden;
  background: #e5e7eb;
  display: flex;
  margin-bottom: 10px;
}

.quality-segment {
  height: 100%;
}

.quality-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(120px, 1fr));
  gap: 8px;
}

.quality-legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: #334155;
}

.quality-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  display: inline-block;
}

.band-excellent {
  background: #166534;
}

.band-good {
  background: #22c55e;
}

.band-fair {
  background: #f1c259;
}

.band-low {
  background: #dc2626;
}

.intent-id-map {
  border-top: 1px solid #dfe9e1;
  margin-top: 10px;
  padding-top: 10px;
}

.intent-id-map summary {
  cursor: pointer;
  color: var(--dash-text);
  font-weight: 600;
}

.intent-id-map-list {
  margin-top: 8px;
  max-height: 200px;
  overflow: auto;
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  background: #fbfefc;
}

.intent-id-map-item {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid #e3ece5;
}

.intent-id-map-item:last-child {
  border-bottom: none;
}

.intent-id {
  font-weight: 700;
  color: var(--dash-text);
}

.intent-name {
  color: #334155;
  word-break: break-word;
}

@media (max-width: 1200px) {
  .kpi-row {
    grid-template-columns: repeat(3, minmax(120px, 1fr));
  }

  .controls-grid {
    grid-template-columns: repeat(2, minmax(150px, 1fr));
  }

  .search-control {
    grid-column: span 2;
  }
}

@media (max-width: 900px) {
  .kpi-row {
    grid-template-columns: repeat(2, minmax(120px, 1fr));
  }

  .quality-legend {
    grid-template-columns: 1fr;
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

  .search-control {
    grid-column: auto;
  }

  .chart-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .tab-btn {
    text-align: center;
  }
}
</style>
