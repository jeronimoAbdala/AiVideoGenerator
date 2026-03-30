import React, { useEffect, useState } from 'react';
import { api } from '../../core/api/client';

const s = {
  title:    { fontSize: '22px', fontWeight: '700', marginBottom: '4px', color: '#fff' },
  sub:      { fontSize: '13px', color: '#555', marginBottom: '28px' },
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  section:  { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '20px', marginBottom: '16px' },
  table:    { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th:       { textAlign: 'left', color: '#555', fontWeight: '600', padding: '8px 12px', borderBottom: '1px solid #222', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.06em' },
  td:       { padding: '10px 12px', borderBottom: '1px solid #1a1a1a', color: '#ccc' },
  tdMono:   { padding: '10px 12px', borderBottom: '1px solid #1a1a1a', color: '#ccc', fontFamily: 'monospace' },
  badge: (role) => ({
    display: 'inline-block', fontSize: '10px', padding: '2px 8px', borderRadius: '999px',
    background: role === 'ADMIN' ? '#312e81' : '#1a1a1a',
    color:      role === 'ADMIN' ? '#818cf8' : '#666',
    border:     `1px solid ${role === 'ADMIN' ? '#4338ca' : '#333'}`
  }),
  addBtn: {
    padding: '9px 20px', background: '#7c3aed', color: '#fff', border: 'none',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
  },
  delBtn: {
    padding: '5px 12px', background: 'transparent', color: '#666', border: '1px solid #333',
    borderRadius: '6px', cursor: 'pointer', fontSize: '12px'
  },
  modal: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 1000
  },
  modalBox: {
    background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '12px',
    padding: '28px', width: '360px', maxWidth: '90vw'
  },
  modalTitle: { fontSize: '16px', fontWeight: '700', color: '#fff', marginBottom: '20px' },
  label:  { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' },
  input:  {
    background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0',
    padding: '8px 12px', borderRadius: '6px', fontSize: '13px', width: '100%',
    boxSizing: 'border-box', marginBottom: '12px'
  },
  select: {
    background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0',
    padding: '8px 12px', borderRadius: '6px', fontSize: '13px', width: '100%',
    boxSizing: 'border-box', marginBottom: '16px', cursor: 'pointer'
  },
  modalActions: { display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' },
  cancelBtn: {
    padding: '9px 20px', background: 'transparent', color: '#666', border: '1px solid #333',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
  },
  submitBtn: {
    padding: '9px 20px', background: '#7c3aed', color: '#fff', border: 'none',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
  },
  error: { color: '#ef4444', fontSize: '12px', marginBottom: '12px' },
  empty: { color: '#444', fontSize: '13px', padding: '16px 0', textAlign: 'center' }
};

const fmt = {
  date: (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
};

export default function UsersPage() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]         = useState({ email: '', password: '', name: '', role: 'USER' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function fetchUsers() {
    try {
      const data = await api.get('/users');
      setUsers(data.items || []);
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  function openModal() {
    setForm({ email: '', password: '', name: '', role: 'USER' });
    setFormError('');
    setShowModal(true);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/users', form);
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(user) {
    if (!confirm(`¿Eliminar a ${user.email}? Esta acción no se puede deshacer.`)) return;
    try {
      await api.del(`/users/${user.id}`);
      fetchUsers();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  }

  return (
    <div style={{ maxWidth: '780px' }}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Usuarios</h1>
          <p style={s.sub}>Gestiona los usuarios del sistema.</p>
        </div>
        <button style={s.addBtn} onClick={openModal}>+ Nuevo usuario</button>
      </div>

      <div style={s.section}>
        {loading ? (
          <div style={s.empty}>Cargando...</div>
        ) : users.length === 0 ? (
          <div style={s.empty}>No hay usuarios. Crea el primero.</div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Email</th>
                <th style={s.th}>Nombre</th>
                <th style={s.th}>Rol</th>
                <th style={s.th}>Creado</th>
                <th style={s.th}></th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td style={s.tdMono}>{user.email}</td>
                  <td style={s.td}>{user.name || '—'}</td>
                  <td style={s.td}><span style={s.badge(user.role)}>{user.role}</span></td>
                  <td style={s.td}>{fmt.date(user.createdAt)}</td>
                  <td style={{ ...s.td, textAlign: 'right' }}>
                    <button style={s.delBtn} onClick={() => handleDelete(user)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div style={s.modalBox}>
            <div style={s.modalTitle}>Crear nuevo usuario</div>
            <form onSubmit={handleCreate}>
              {formError && <div style={s.error}>{formError}</div>}
              <label style={s.label}>Email</label>
              <input
                style={s.input}
                type="email"
                required
                placeholder="user@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
              <label style={s.label}>Nombre (opcional)</label>
              <input
                style={s.input}
                type="text"
                placeholder="Nombre completo"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
              <label style={s.label}>Contraseña</label>
              <input
                style={s.input}
                type="password"
                required
                minLength={8}
                placeholder="Mínimo 8 caracteres"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              />
              <label style={s.label}>Rol</label>
              <select
                style={s.select}
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              >
                <option value="USER">Usuario</option>
                <option value="ADMIN">Admin</option>
              </select>
              <div style={s.modalActions}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" style={s.submitBtn} disabled={submitting}>
                  {submitting ? 'Creando...' : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
