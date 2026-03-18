import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../core/api/client';

const s = {
  page:    { padding: '0' },
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' },
  title:   { fontSize: '22px', fontWeight: '700', color: '#fff' },
  newBtn:  { padding: '10px 20px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', textDecoration: 'none' },
  grid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' },
  card:    { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '20px', cursor: 'pointer', transition: 'border-color 0.15s', textDecoration: 'none', display: 'block' },
  cardTitle: { fontSize: '15px', fontWeight: '600', color: '#fff', marginBottom: '8px' },
  cardMeta:  { fontSize: '12px', color: '#555', marginBottom: '12px' },
  badge: (status) => {
    const map = { COMPLETED: ['#14532d', '#22c55e'], PROCESSING: ['#1c3358', '#60a5fa'], PENDING: ['#292524', '#a8a29e'], FAILED: ['#450a0a', '#ef4444'] };
    const [bg, text] = map[status] || map.PENDING;
    return { display: 'inline-block', fontSize: '11px', padding: '2px 10px', borderRadius: '999px', background: bg, color: text };
  },
  empty:   { textAlign: 'center', padding: '60px 0', color: '#444' },
  emptyTitle: { fontSize: '16px', color: '#666', marginBottom: '8px' },
  deleteBtn: { float: 'right', background: 'transparent', border: 'none', color: '#444', cursor: 'pointer', fontSize: '14px', padding: '0 4px' }
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function DashboardPage() {
  const [presentations, setPresentations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const navigate = useNavigate();

  async function load() {
    try {
      const { items } = await api.get('/presentations');
      setPresentations(items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(e, id) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Delete this presentation?')) return;
    await api.del(`/presentations/${id}`);
    setPresentations(ps => ps.filter(p => p.id !== id));
  }

  if (loading) return <div style={{ color: '#555', padding: '20px' }}>Loading…</div>;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>Presentations</div>
        <Link to="/presentations/new" style={s.newBtn}>+ New Presentation</Link>
      </div>

      {presentations.length === 0 ? (
        <div style={s.empty}>
          <div style={s.emptyTitle}>No presentations yet</div>
          <p style={{ color: '#555', fontSize: '13px' }}>Create your first AI-generated presentation.</p>
          <Link to="/presentations/new" style={{ ...s.newBtn, display: 'inline-block', marginTop: '16px' }}>
            + New Presentation
          </Link>
        </div>
      ) : (
        <div style={s.grid}>
          {presentations.map(p => {
            const latest = p.generations?.[0];
            return (
              <div
                key={p.id}
                style={s.card}
                onClick={() => latest ? navigate(`/editor/${latest.id}`) : navigate(`/presentations/${p.id}`)}
              >
                <button style={s.deleteBtn} onClick={e => handleDelete(e, p.id)} title="Delete">✕</button>
                <div style={s.cardTitle}>{p.title}</div>
                <div style={s.cardMeta}>{formatDate(p.createdAt)}</div>
                {latest && (
                  <span style={s.badge(latest.status)}>
                    {latest.status.charAt(0) + latest.status.slice(1).toLowerCase()}
                    {latest.status === 'PROCESSING' && ' ···'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
