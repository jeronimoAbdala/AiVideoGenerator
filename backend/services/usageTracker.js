const fs = require('fs');
const path = require('path');

// ─── Pricing (USD per token) ────────────────────────────────────────────────
const PRICING = {
  'gemini-1.5-pro':    { input: 0.000003,  output: 0.000006  },
  'gemini-1.5-flash':  { input: 0.0000005, output: 0.000001  },
  'gemini-2.0-flash':  { input: 0.000001,  output: 0.000004  },
  // Veo: billed per second of video generated (estimated)
  'veo-2.0-generate-001':     { perSecond: 0.05  },
  'veo-3.0-generate-preview': { perSecond: 0.10  }
};

const WARN_THRESHOLD     = 5;   // USD
const CRITICAL_THRESHOLD = 10;  // USD

const STORE_PATH = path.join(__dirname, '../data/usage.json');

// ─── In-memory store ─────────────────────────────────────────────────────────
let store = {
  requests:          [],
  totalCost:         0,
  totalInputTokens:  0,
  totalOutputTokens: 0,
  totalRequests:     0,
  sessionStart:      new Date().toISOString()
};

// ─── Persistence ─────────────────────────────────────────────────────────────
function load() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    }
  } catch { /* start fresh on parse error */ }
}

function persist() {
  try { fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2)); } catch { }
}

load();

// ─── Cost calculation ─────────────────────────────────────────────────────────
function calcCost(model, { inputTokens = 0, outputTokens = 0, durationSeconds = 0 } = {}) {
  const p = PRICING[model];
  if (!p) return 0;
  if (p.perSecond !== undefined) return p.perSecond * (durationSeconds || 5); // default 5s
  return (inputTokens * p.input) + (outputTokens * p.output);
}

// ─── Track a request ─────────────────────────────────────────────────────────
function track({ model, inputTokens = 0, outputTokens = 0, durationSeconds = 0, prompt = '', type = 'text' }) {
  const cost = calcCost(model, { inputTokens, outputTokens, durationSeconds });

  const entry = {
    id:            Date.now().toString(),
    timestamp:     new Date().toISOString(),
    model,
    type,
    inputTokens,
    outputTokens,
    durationSeconds,
    cost,
    promptPreview: (prompt || '').slice(0, 80)
  };

  store.requests.unshift(entry);
  if (store.requests.length > 100) store.requests = store.requests.slice(0, 100);

  store.totalCost          += cost;
  store.totalInputTokens   += inputTokens;
  store.totalOutputTokens  += outputTokens;
  store.totalRequests      += 1;

  persist();
  return entry;
}

// ─── Aggregated stats ─────────────────────────────────────────────────────────
function getStats() {
  const today          = new Date().toISOString().slice(0, 10);
  const todayRows      = store.requests.filter(r => r.timestamp.startsWith(today));
  const sessionRows    = store.requests.filter(r => r.timestamp >= store.sessionStart);

  return {
    totalRequests:     store.totalRequests,
    totalInputTokens:  store.totalInputTokens,
    totalOutputTokens: store.totalOutputTokens,
    totalCost:         store.totalCost,
    costToday:         todayRows.reduce((s, r) => s + r.cost, 0),
    costSession:       sessionRows.reduce((s, r) => s + r.cost, 0),
    avgCostPerRequest: store.totalRequests > 0 ? store.totalCost / store.totalRequests : 0,
    lastRequests:      store.requests.slice(0, 10),
    requestsPerDay:    getRequestsPerDay(),
    alertLevel:        store.totalCost >= CRITICAL_THRESHOLD ? 'critical'
                     : store.totalCost >= WARN_THRESHOLD     ? 'warning'
                     : 'ok',
    pricing:       PRICING,
    sessionStart:  store.sessionStart
  };
}

function getRequestsPerDay() {
  const byDay = {};
  for (const r of store.requests) {
    const day = r.timestamp.slice(0, 10);
    if (!byDay[day]) byDay[day] = { count: 0, cost: 0 };
    byDay[day].count += 1;
    byDay[day].cost  += r.cost;
  }
  return Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, d]) => ({ date, count: d.count, cost: d.cost }));
}

// ─── Reset ────────────────────────────────────────────────────────────────────
function reset() {
  store = {
    requests:          [],
    totalCost:         0,
    totalInputTokens:  0,
    totalOutputTokens: 0,
    totalRequests:     0,
    sessionStart:      new Date().toISOString()
  };
  persist();
}

module.exports = { track, getStats, reset, calcCost, PRICING, WARN_THRESHOLD, CRITICAL_THRESHOLD };
