import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../core/api/client';

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  page:    { maxWidth: '780px' },
  title:   { fontSize: '22px', fontWeight: '700', marginBottom: '4px', color: '#fff' },
  sub:     { fontSize: '13px', color: '#555', marginBottom: '28px' },
  section: {
    background: '#1a1a1a', border: '1px solid #2a2a2a',
    borderRadius: '10px', padding: '20px', marginBottom: '16px'
  },
  sectionTitle: { fontSize: '14px', fontWeight: '600', color: '#fff', marginBottom: '16px' },
  field:  { marginBottom: '12px' },
  label:  { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' },
  input:  {
    background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0',
    padding: '8px 12px', borderRadius: '6px', fontSize: '13px', width: '100%', boxSizing: 'border-box'
  },
  select: {
    background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0',
    padding: '8px 12px', borderRadius: '6px', fontSize: '13px', width: '100%', cursor: 'pointer'
  },
  row:    { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' },
  badge: (ok) => ({
    display: 'inline-block', fontSize: '10px', padding: '2px 8px', borderRadius: '999px',
    background: ok ? '#14532d' : '#450a0a', color: ok ? '#22c55e' : '#ef4444'
  }),
  saveBtn: {
    padding: '10px 24px', background: '#7c3aed', color: '#fff', border: 'none',
    borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
  },
  resetBtn: {
    padding: '8px 16px', background: 'transparent', color: '#666', border: '1px solid #333',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px', marginLeft: '8px'
  },
  success: { color: '#22c55e', fontSize: '13px', marginTop: '8px' },
  hint:    { fontSize: '12px', color: '#555', marginTop: '6px' },

  // Dashboard cards
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', marginBottom: '16px' },
  card: (accent) => ({
    background: '#111', border: `1px solid ${accent || '#2a2a2a'}`,
    borderRadius: '8px', padding: '14px 16px'
  }),
  cardLabel: { fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' },
  cardValue: { fontSize: '22px', fontWeight: '700', color: '#fff' },
  cardSub:   { fontSize: '11px', color: '#555', marginTop: '3px' },

  // Alert banners
  alertWarn: {
    background: '#422006', border: '1px solid #92400e', borderRadius: '8px',
    padding: '12px 16px', marginBottom: '16px', color: '#fbbf24', fontSize: '13px', display: 'flex', gap: '8px'
  },
  alertCrit: {
    background: '#450a0a', border: '1px solid #991b1b', borderRadius: '8px',
    padding: '12px 16px', marginBottom: '16px', color: '#fca5a5', fontSize: '13px', display: 'flex', gap: '8px'
  },

  // Requests table
  table:  { width: '100%', borderCollapse: 'collapse', fontSize: '12px' },
  th:     { textAlign: 'left', color: '#555', fontWeight: '600', padding: '6px 10px', borderBottom: '1px solid #222', textTransform: 'uppercase', fontSize: '10px' },
  td:     { padding: '7px 10px', borderBottom: '1px solid #1a1a1a', color: '#ccc' },
  tdMono: { padding: '7px 10px', borderBottom: '1px solid #1a1a1a', color: '#ccc', fontFamily: 'monospace' },

  // Bar chart
  barRow:   { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', fontSize: '12px' },
  barLabel: { width: '90px', color: '#666', textAlign: 'right', flexShrink: 0 },
  barTrack: { flex: 1, background: '#1a1a1a', borderRadius: '3px', height: '8px', overflow: 'hidden' },
  barFill:  (pct, color) => ({
    height: '100%', width: `${pct}%`, background: color || '#7c3aed', borderRadius: '3px',
    transition: 'width 0.4s ease'
  }),
  barCount: { width: '40px', color: '#555', textAlign: 'right', flexShrink: 0 }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = {
  usd:  (n) => `$${(n || 0).toFixed(4)}`,
  num:  (n) => (n || 0).toLocaleString(),
  pct:  (n, max) => max > 0 ? Math.round((n / max) * 100) : 0,
  ts:   (iso) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
  type: (t) => t === 'video' ? '🎬' : '💬'
};

const TYPE_COLOR = { video: '#06b6d4', text: '#7c3aed' };

// ─── Component ────────────────────────────────────────────────────────────────
export default function Settings() {
  const [geminiApiKey, setGeminiApiKey]     = useState('');
  const [selectedModel, setSelectedModel]   = useState('gemini-1.5-flash');
  const [providers, setProviders]           = useState([]);
  const [saved, setSaved]                   = useState(false);
  const [stats, setStats]                   = useState(null);
  const [loadingStats, setLoadingStats]     = useState(true);
  const intervalRef = useRef(null);

  // Load settings once
  useEffect(() => {
    api.get('/settings').then(s => {
      if (s.geminiApiKey)  setGeminiApiKey(s.geminiApiKey);
    }).catch(console.error);
    api.get('/providers').then(setProviders).catch(console.error);
  }, []);

  // Poll usage stats every 5s
  const fetchStats = useCallback(() => {
    api.get('/usage').then(data => {
      setStats(data);
      setLoadingStats(false);
    }).catch(() => setLoadingStats(false));
  }, []);

  useEffect(() => {
    fetchStats();
    intervalRef.current = setInterval(fetchStats, 5000);
    return () => clearInterval(intervalRef.current);
  }, [fetchStats]);

  const googleConfigured = providers.find(p => p.name === 'google')?.configured;

  async function handleSave(e) {
    e.preventDefault();
    try {
      await api.post('/settings', { geminiApiKey });
      const updated = await api.get('/providers');
      setProviders(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Error guardando: ' + err.message);
    }
  }

  async function handleReset() {
    if (!confirm('¿Resetear todos los datos de uso? Esta acción no se puede deshacer.')) return;
    await api.del('/usage');
    fetchStats();
  }

  // ─── Alert banner ───────────────────────────────────────────────────────────
  function AlertBanner() {
    if (!stats || stats.alertLevel === 'ok') return null;
    const isCrit = stats.alertLevel === 'critical';
    return (
      <div style={isCrit ? s.alertCrit : s.alertWarn}>
        <span>{isCrit ? '🚨' : '⚠️'}</span>
        <span>
          <strong>{isCrit ? 'CRITICAL: ' : 'WARNING: '}</strong>
          Total spend {fmt.usd(stats.totalCost)} has exceeded the ${isCrit ? '10' : '5'} threshold.
          {isCrit ? ' Consider pausing API calls.' : ' Monitor usage carefully.'}
        </span>
      </div>
    );
  }

  // ─── KPI cards ──────────────────────────────────────────────────────────────
  function StatCards() {
    if (!stats) return null;
    const costAccent = stats.alertLevel === 'critical' ? '#991b1b'
                     : stats.alertLevel === 'warning'  ? '#92400e'
                     : '#2a2a2a';
    return (
      <div style={s.cardGrid}>
        <div style={s.card(costAccent)}>
          <div style={s.cardLabel}>Total Cost</div>
          <div style={{ ...s.cardValue, color: stats.alertLevel === 'critical' ? '#fca5a5' : stats.alertLevel === 'warning' ? '#fbbf24' : '#fff' }}>
            {fmt.usd(stats.totalCost)}
          </div>
          <div style={s.cardSub}>all time</div>
        </div>

        <div style={s.card()}>
          <div style={s.cardLabel}>Today</div>
          <div style={s.cardValue}>{fmt.usd(stats.costToday)}</div>
          <div style={s.cardSub}>this calendar day</div>
        </div>

        <div style={s.card()}>
          <div style={s.cardLabel}>This Session</div>
          <div style={s.cardValue}>{fmt.usd(stats.costSession)}</div>
          <div style={s.cardSub}>since server start</div>
        </div>

        <div style={s.card()}>
          <div style={s.cardLabel}>Requests</div>
          <div style={s.cardValue}>{fmt.num(stats.totalRequests)}</div>
          <div style={s.cardSub}>avg {fmt.usd(stats.avgCostPerRequest)} ea.</div>
        </div>

        <div style={s.card()}>
          <div style={s.cardLabel}>Input Tokens</div>
          <div style={s.cardValue}>{fmt.num(stats.totalInputTokens)}</div>
          <div style={s.cardSub}>prompt tokens</div>
        </div>

        <div style={s.card()}>
          <div style={s.cardLabel}>Output Tokens</div>
          <div style={s.cardValue}>{fmt.num(stats.totalOutputTokens)}</div>
          <div style={s.cardSub}>completion tokens</div>
        </div>
      </div>
    );
  }

  // ─── Daily bar chart ─────────────────────────────────────────────────────────
  function DailyChart() {
    if (!stats?.requestsPerDay?.length) return (
      <div style={{ color: '#444', fontSize: '13px', padding: '8px 0' }}>No requests yet.</div>
    );
    const maxCount = Math.max(...stats.requestsPerDay.map(d => d.count), 1);
    return (
      <div>
        {stats.requestsPerDay.map(day => (
          <div key={day.date} style={s.barRow}>
            <div style={s.barLabel}>{day.date.slice(5)}</div>
            <div style={s.barTrack}>
              <div style={s.barFill(fmt.pct(day.count, maxCount))} />
            </div>
            <div style={s.barCount}>{day.count}</div>
            <div style={{ ...s.barCount, width: '60px', color: '#888' }}>{fmt.usd(day.cost)}</div>
          </div>
        ))}
      </div>
    );
  }

  // ─── Last 10 requests table ──────────────────────────────────────────────────
  function RequestsTable() {
    if (!stats?.lastRequests?.length) return (
      <div style={{ color: '#444', fontSize: '13px', padding: '8px 0' }}>No requests recorded yet.</div>
    );
    return (
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Time</th>
            <th style={s.th}>Type</th>
            <th style={s.th}>Model</th>
            <th style={s.th}>In</th>
            <th style={s.th}>Out</th>
            <th style={s.th}>Cost</th>
            <th style={s.th}>Prompt</th>
          </tr>
        </thead>
        <tbody>
          {stats.lastRequests.map(r => (
            <tr key={r.id}>
              <td style={s.tdMono}>{fmt.ts(r.timestamp)}</td>
              <td style={s.td}>
                <span style={{ color: TYPE_COLOR[r.type] || '#888', fontSize: '13px' }}>
                  {fmt.type(r.type)} {r.type}
                </span>
              </td>
              <td style={s.tdMono}>{r.model}</td>
              <td style={s.td}>{r.type === 'video' ? `${r.durationSeconds}s` : fmt.num(r.inputTokens)}</td>
              <td style={s.td}>{r.type === 'video' ? '—' : fmt.num(r.outputTokens)}</td>
              <td style={{ ...s.tdMono, color: '#7c3aed' }}>{fmt.usd(r.cost)}</td>
              <td style={{ ...s.td, color: '#555', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {r.promptPreview || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // ─── Pricing reference ───────────────────────────────────────────────────────
  function PricingTable() {
    const rows = [
      { model: 'gemini-1.5-flash',           input: '$0.0000005', output: '$0.000001'  },
      { model: 'gemini-1.5-pro',             input: '$0.000003',  output: '$0.000006'  },
      { model: 'gemini-2.0-flash',           input: '$0.000001',  output: '$0.000004'  },
      { model: 'veo-2.0-generate-001',       input: '$0.05/s',    output: '—'          },
      { model: 'veo-3.0-generate-preview',   input: '$0.10/s',    output: '—'          }
    ];
    return (
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Model</th>
            <th style={s.th}>Input</th>
            <th style={s.th}>Output</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.model}>
              <td style={s.tdMono}>{r.model}</td>
              <td style={s.tdMono}>{r.input}</td>
              <td style={s.tdMono}>{r.output}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={s.page}>
      <h1 style={s.title}>Configuración & Usage</h1>
      <p style={s.sub}>API settings and real-time cost tracking.</p>

      <AlertBanner />

      {/* ── API Configuration ── */}
      <div style={s.section}>
        <div style={s.row}>
          <span style={s.sectionTitle}>Google AI Studio</span>
          <span style={s.badge(googleConfigured)}>
            {googleConfigured ? 'Configured' : 'No API key'}
          </span>
        </div>

        <form onSubmit={handleSave}>
          <div style={s.field}>
            <div style={s.label}>Gemini API Key</div>
            <input
              type="password"
              style={s.input}
              placeholder="AIza..."
              value={geminiApiKey}
              onChange={e => setGeminiApiKey(e.target.value)}
            />
            <div style={s.hint}>
              Get your free key at{' '}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" style={{ color: '#7c3aed' }}>
                aistudio.google.com/apikey
              </a>
            </div>
          </div>

          <div style={s.field}>
            <div style={s.label}>Default Text Model</div>
            <select
              style={s.select}
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
            >
              <option value="gemini-1.5-flash">gemini-1.5-flash (fastest, cheapest)</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro (most capable)</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash (latest)</option>
            </select>
          </div>

          <button type="submit" style={s.saveBtn}>Save Settings</button>
          {saved && <span style={s.success}>&nbsp; ✓ Saved</span>}
        </form>
      </div>

      {/* ── Usage Dashboard ── */}
      <div style={s.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={s.sectionTitle}>Usage Dashboard</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: '#444' }}>auto-refreshes every 5s</span>
            <button onClick={handleReset} style={s.resetBtn}>Reset data</button>
          </div>
        </div>

        {loadingStats ? (
          <div style={{ color: '#555', fontSize: '13px' }}>Loading...</div>
        ) : (
          <StatCards />
        )}
      </div>

      {/* ── Requests per Day ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Requests per Day (last 7 days)</div>
        <DailyChart />
      </div>

      {/* ── Last 10 Requests ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Last 10 Requests</div>
        <div style={{ overflowX: 'auto' }}>
          <RequestsTable />
        </div>
      </div>

      {/* ── Pricing Reference ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Pricing Reference</div>
        <div style={{ ...s.hint, marginBottom: '12px' }}>
          Veo is billed per second of video generated. Text models are per token.
          Edit <code style={{ color: '#7c3aed' }}>backend/services/usageTracker.js</code> to update prices.
        </div>
        <PricingTable />
      </div>
    </div>
  );
}
