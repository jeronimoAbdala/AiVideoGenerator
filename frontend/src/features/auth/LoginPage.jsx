import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../core/auth/authStore';

const s = {
  page:    { minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  box:     { background: '#161616', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '40px', width: '360px' },
  logo:    { fontSize: '18px', fontWeight: '700', color: '#fff', textAlign: 'center', marginBottom: '8px', letterSpacing: '0.04em' },
  sub:     { fontSize: '13px', color: '#555', textAlign: 'center', marginBottom: '32px' },
  label:   { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' },
  input:   { background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', width: '100%', boxSizing: 'border-box', marginBottom: '16px' },
  btn:     { width: '100%', padding: '12px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  error:   { color: '#ef4444', fontSize: '13px', marginTop: '12px', textAlign: 'center' }
};

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const login    = useAuthStore(s => s.login);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.box}>
        <div style={s.logo}>Veo Generator</div>
        <div style={s.sub}>Admin panel — sign in to continue</div>
        <form onSubmit={handleSubmit}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" autoFocus value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@yourapp.com" required />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          <button style={s.btn} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        {error && <div style={s.error}>{error}</div>}
      </div>
    </div>
  );
}
