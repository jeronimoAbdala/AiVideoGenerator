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

  // Tables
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

const ACTION_LABEL = {
  LOGIN:                'Inicio de sesión',
  LOGOUT:               'Cierre de sesión',
  CREATE_PRESENTATION:  'Nueva presentación',
  DELETE_PRESENTATION:  'Eliminó presentación',
  GENERATE_VIDEO:       'Generó video',
  ADD_OBSERVATION:      'Añadió observación',
  DELETE_OBSERVATION:   'Eliminó observación',
  REGENERATE:           'Regeneró video',
  CREATE_USER:          'Creó usuario',
  DELETE_USER:          'Eliminó usuario'
};

const ACTION_COLOR = {
  LOGIN: '#22c55e', LOGOUT: '#888',
  CREATE_PRESENTATION: '#60a5fa', DELETE_PRESENTATION: '#ef4444',
  GENERATE_VIDEO: '#7c3aed', REGENERATE: '#a855f7',
  ADD_OBSERVATION: '#f59e0b', DELETE_OBSERVATION: '#888',
  CREATE_USER: '#22d3ee', DELETE_USER: '#ef4444'
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function Settings() {
  const [geminiApiKey, setGeminiApiKey]     = useState('');
  const [selectedModel, setSelectedModel]   = useState('gemini-1.5-flash');
  const [providers, setProviders]           = useState([]);
  const [saved, setSaved]                   = useState(false);

  // Usage stats from legacy usageTracker
  const [stats, setStats]                   = useState(null);
  const [loadingStats, setLoadingStats]     = useState(true);

  // Audit stats from DB
  const [auditStats, setAuditStats]         = useState(null);

  const intervalRef = useRef(null);

  useEffect(() => {
    api.get('/settings').then(s => {
      if (s.geminiApiKey) setGeminiApiKey(s.geminiApiKey);
    }).catch(console.error);
    api.get('/providers').then(setProviders).catch(console.error);
  }, []);

  const fetchStats = useCallback(() => {
    api.get('/usage').then(data => {
      setStats(data);
      setLoadingStats(false);
    }).catch(() => setLoadingStats(false));

    api.get('/audit/stats').then(data => {
      setAuditStats(data);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    fetchStats();
    intervalRef.current = setInterval(fetchStats, 10000);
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
    if (!confirm('¿Resetear los datos de uso? Esta acción no se puede deshacer.')) return;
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
          Gasto total {fmt.usd(stats.totalCost)} superó el umbral de ${isCrit ? '10' : '5'}.
          {isCrit ? ' Considera pausar llamadas a la API.' : ' Monitorea el uso.'}
        </span>
      </div>
    );
  }

  // ─── KPI cards — usage tracker (cost) ───────────────────────────────────────
  function StatCards() {
    if (!stats) return null;
    const costAccent = stats.alertLevel === 'critical' ? '#991b1b'
                     : stats.alertLevel === 'warning'  ? '#92400e'
                     : '#2a2a2a';
    return (
      <div style={s.cardGrid}>
        <div style={s.card(costAccent)}>
          <div style={s.cardLabel}>Costo Total</div>
          <div style={{ ...s.cardValue, color: stats.alertLevel === 'critical' ? '#fca5a5' : stats.alertLevel === 'warning' ? '#fbbf24' : '#fff' }}>
            {fmt.usd(stats.totalCost)}
          </div>
          <div style={s.cardSub}>todo el tiempo</div>
        </div>
        <div style={s.card()}>
          <div style={s.cardLabel}>Hoy</div>
          <div style={s.cardValue}>{fmt.usd(stats.costToday)}</div>
          <div style={s.cardSub}>este día</div>
        </div>
        <div style={s.card()}>
          <div style={s.cardLabel}>Esta Sesión</div>
          <div style={s.cardValue}>{fmt.usd(stats.costSession)}</div>
          <div style={s.cardSub}>desde reinicio</div>
        </div>
        <div style={s.card()}>
          <div style={s.cardLabel}>Requests</div>
          <div style={s.cardValue}>{fmt.num(stats.totalRequests)}</div>
          <div style={s.cardSub}>avg {fmt.usd(stats.avgCostPerRequest)} c/u</div>
        </div>
      </div>
    );
  }

  // ─── Video generation stats from DB ─────────────────────────────────────────
  function GenerationCards() {
    if (!auditStats?.generationStats) return null;
    const g = auditStats.generationStats;
    return (
      <div style={s.cardGrid}>
        <div style={s.card()}>
          <div style={s.cardLabel}>Generaciones</div>
          <div style={s.cardValue}>{fmt.num(g.total)}</div>
          <div style={s.cardSub}>total creadas</div>
        </div>
        <div style={s.card('#14532d')}>
          <div style={s.cardLabel}>Completadas</div>
          <div style={{ ...s.cardValue, color: '#22c55e' }}>{fmt.num(g.completed)}</div>
          <div style={s.cardSub}>{g.total > 0 ? Math.round((g.completed/g.total)*100) : 0}% éxito</div>
        </div>
        <div style={s.card(g.failed > 0 ? '#450a0a' : '#2a2a2a')}>
          <div style={s.cardLabel}>Fallidas</div>
          <div style={{ ...s.cardValue, color: g.failed > 0 ? '#ef4444' : '#fff' }}>{fmt.num(g.failed)}</div>
          <div style={s.cardSub}>errores</div>
        </div>
        <div style={s.card()}>
          <div style={s.cardLabel}>Duración Total</div>
          <div style={s.cardValue}>{g.totalDurationSeconds}s</div>
          <div style={s.cardSub}>video generado</div>
        </div>
        <div style={s.card()}>
          <div style={s.cardLabel}>Hoy (acciones)</div>
          <div style={s.cardValue}>{fmt.num(auditStats.today?.actions || 0)}</div>
          <div style={s.cardSub}>acciones del día</div>
        </div>
      </div>
    );
  }

  // ─── Daily activity chart ────────────────────────────────────────────────────
  function DailyChart() {
    // Merge data from usageTracker (requestsPerDay) with audit stats
    const data = stats?.requestsPerDay || [];
    if (!data.length) return (
      <div style={{ color: '#444', fontSize: '13px', padding: '8px 0' }}>Sin requests aún.</div>
    );
    const maxCount = Math.max(...data.map(d => d.count), 1);
    return (
      <div>
        {data.map(day => (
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

  // ─── Recent activity from AuditLog ──────────────────────────────────────────
  function ActivityLog() {
    const logs = auditStats?.recentActivity || [];
    if (!logs.length) return (
      <div style={{ color: '#444', fontSize: '13px', padding: '8px 0' }}>Sin actividad registrada.</div>
    );
    return (
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Fecha</th>
            <th style={s.th}>Usuario</th>
            <th style={s.th}>Acción</th>
            <th style={s.th}>Detalle</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id}>
              <td style={s.tdMono}>{fmt.ts(log.createdAt)}</td>
              <td style={s.td}>{log.user?.email || '—'}</td>
              <td style={s.td}>
                <span style={{ color: ACTION_COLOR[log.action] || '#888', fontSize: '12px' }}>
                  {ACTION_LABEL[log.action] || log.action}
                </span>
              </td>
              <td style={{ ...s.td, color: '#555', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {log.metadata ? JSON.stringify(log.metadata).slice(0, 60) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // ─── Last 10 API requests (usageTracker) ─────────────────────────────────────
  function RequestsTable() {
    if (!stats?.lastRequests?.length) return (
      <div style={{ color: '#444', fontSize: '13px', padding: '8px 0' }}>Sin requests registrados.</div>
    );
    return (
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Hora</th>
            <th style={s.th}>Tipo</th>
            <th style={s.th}>Modelo</th>
            <th style={s.th}>Duración</th>
            <th style={s.th}>Costo</th>
          </tr>
        </thead>
        <tbody>
          {stats.lastRequests.map(r => (
            <tr key={r.id}>
              <td style={s.tdMono}>{fmt.ts(r.timestamp)}</td>
              <td style={s.td}>
                <span style={{ color: r.type === 'video' ? '#06b6d4' : '#7c3aed', fontSize: '13px' }}>
                  {fmt.type(r.type)} {r.type}
                </span>
              </td>
              <td style={s.tdMono}>{r.model}</td>
              <td style={s.td}>{r.type === 'video' ? `${r.durationSeconds}s` : `${fmt.num(r.inputTokens)} tkn`}</td>
              <td style={{ ...s.tdMono, color: '#7c3aed' }}>{fmt.usd(r.cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // ─── Pricing reference ───────────────────────────────────────────────────────
  function PricingTable() {
    const rows = [
      { model: 'veo-2.0-generate-001',       input: '$0.05/s',    output: '—' },
      { model: 'veo-3.0-generate-preview',   input: '$0.10/s',    output: '—' },
      { model: 'gemini-1.5-flash',           input: '$0.0000005', output: '$0.000001' },
      { model: 'gemini-2.0-flash',           input: '$0.000001',  output: '$0.000004' }
    ];
    return (
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Modelo</th>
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
      <h1 style={s.title}>Configuración & Uso</h1>
      <p style={s.sub}>Configuración de API y estadísticas de uso en tiempo real.</p>

      <AlertBanner />

      {/* ── API Configuration ── */}
      <div style={s.section}>
        <div style={s.row}>
          <span style={s.sectionTitle}>Google AI Studio</span>
          <span style={s.badge(googleConfigured)}>
            {googleConfigured ? 'Configurado' : 'Sin API key'}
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
          </div>
          <div style={s.field}>
            <div style={s.label}>Modelo de texto por defecto</div>
            <select style={s.select} value={selectedModel} onChange={e => setSelectedModel(e.target.value)}>
              <option value="gemini-1.5-flash">gemini-1.5-flash (rápido)</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash (último)</option>
            </select>
          </div>
          <button type="submit" style={s.saveBtn}>Guardar</button>
          {saved && <span style={s.success}>&nbsp; ✓ Guardado</span>}
        </form>
      </div>

      {/* ── Video Generation Stats (from DB) ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Estadísticas de Generación</div>
        {auditStats ? <GenerationCards /> : (
          <div style={{ color: '#555', fontSize: '13px' }}>Cargando...</div>
        )}
      </div>

      {/* ── Cost Dashboard (usageTracker) ── */}
      <div style={s.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={s.sectionTitle}>Dashboard de Costos</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: '#444' }}>auto-refresh 10s</span>
            <button onClick={handleReset} style={s.resetBtn}>Reset</button>
          </div>
        </div>
        {loadingStats ? (
          <div style={{ color: '#555', fontSize: '13px' }}>Cargando...</div>
        ) : (
          <StatCards />
        )}
      </div>

      {/* ── Daily Activity ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Actividad Diaria (últimos 7 días)</div>
        <DailyChart />
      </div>

      {/* ── Recent Activity Log from DB ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Actividad Reciente</div>
        <div style={{ overflowX: 'auto' }}>
          <ActivityLog />
        </div>
      </div>

      {/* ── Last API Requests ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Últimas Requests a Veo</div>
        <div style={{ overflowX: 'auto' }}>
          <RequestsTable />
        </div>
      </div>

      {/* ── Pricing Reference ── */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Referencia de Precios</div>
        <PricingTable />
      </div>
    </div>
  );
}
