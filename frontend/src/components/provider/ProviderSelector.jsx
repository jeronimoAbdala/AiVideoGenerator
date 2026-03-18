import React from 'react';
import { useProviders } from '../../hooks/useProviders';

const styles = {
  row: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  group: { display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 },
  label: { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em' },
  select: {
    background: '#1e1e1e',
    border: '1px solid #333',
    color: '#e0e0e0',
    padding: '8px 10px',
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer'
  }
};

export default function ProviderSelector({ provider, model, taskType, onProviderChange, onModelChange }) {
  const providers = useProviders();

  const filtered = providers.filter(p =>
    !taskType || p.capabilities.includes(taskType)
  );

  const selected = providers.find(p => p.name === provider);
  const models = selected?.models?.[taskType] || [];

  return (
    <div style={styles.row}>
      <div style={styles.group}>
        <label style={styles.label}>Proveedor</label>
        <select
          style={styles.select}
          value={provider}
          onChange={e => onProviderChange(e.target.value)}
        >
          {filtered.map(p => (
            <option key={p.name} value={p.name} disabled={!p.configured}>
              {p.label}{!p.configured ? ' (sin API key)' : ''}
            </option>
          ))}
        </select>
      </div>

      {models.length > 0 && (
        <div style={styles.group}>
          <label style={styles.label}>Modelo</label>
          <select
            style={styles.select}
            value={model}
            onChange={e => onModelChange(e.target.value)}
          >
            {models.map(m => (
              <option key={m.id} value={m.id}>{m.label} — {m.description}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
