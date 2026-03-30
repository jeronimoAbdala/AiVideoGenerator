import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../core/auth/authStore';

const s = {
  layout:    { display: 'flex', minHeight: '100vh', background: '#0a0a0a' },
  sidebar:   { width: '220px', minHeight: '100vh', background: '#161616', borderRight: '1px solid #222', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 },
  logo:      { padding: '0 20px 24px', fontSize: '13px', fontWeight: '700', color: '#fff', letterSpacing: '0.06em', textTransform: 'uppercase' },
  nav:       { flex: 1 },
  link:      { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px', color: '#666', textDecoration: 'none', fontSize: '13px', transition: 'color 0.1s' },
  active:    { color: '#fff', background: '#242424' },
  footer:    { padding: '16px 20px', borderTop: '1px solid #1e1e1e' },
  userInfo:  { fontSize: '11px', color: '#444', marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  logoutBtn: { background: 'transparent', border: 'none', color: '#444', cursor: 'pointer', fontSize: '12px', padding: 0 },
  main:      { flex: 1, padding: '36px 40px', overflow: 'auto' }
};

const NAV_BASE = [
  { to: '/',                   label: 'Dashboard',  icon: '▦', end: true },
  { to: '/presentations/new',  label: 'New Video',  icon: '✦' },
  { to: '/settings',           label: 'Settings',   icon: '⚙' }
];

const NAV_ADMIN = [
  { to: '/users', label: 'Usuarios', icon: '👤' }
];

export default function AppLayout({ children }) {
  const logout   = useAuthStore(s => s.logout);
  const user     = useAuthStore(s => s.user);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN';
  const navItems = isAdmin ? [...NAV_BASE, ...NAV_ADMIN] : NAV_BASE;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div style={s.layout}>
      <aside style={s.sidebar}>
        <div style={s.logo}>Veo Generator</div>
        <nav style={s.nav}>
          {navItems.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              style={({ isActive }) => ({ ...s.link, ...(isActive ? s.active : {}) })}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={s.footer}>
          {user && <div style={s.userInfo}>{user.email}</div>}
          <button style={s.logoutBtn} onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </aside>
      <main style={s.main}>{children}</main>
    </div>
  );
}
