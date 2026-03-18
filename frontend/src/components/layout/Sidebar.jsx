import React from 'react';
import { NavLink } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';

const NAV = [
  { to: '/', label: 'Texto → Video', icon: '✦' },
  { to: '/image-to-video', label: 'Imagen → Video', icon: '◈' },
  { to: '/video-edit', label: 'Editar Video', icon: '◉' },
  { to: '/gallery', label: 'Galería', icon: '▦' },
  { to: '/settings', label: 'Config', icon: '⚙' }
];

const styles = {
  sidebar: {
    width: '220px',
    minHeight: '100vh',
    background: '#161616',
    borderRight: '1px solid #2a2a2a',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 0'
  },
  logo: {
    padding: '0 20px 24px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#fff',
    letterSpacing: '0.05em',
    textTransform: 'uppercase'
  },
  nav: { flex: 1 },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 20px',
    color: '#888',
    textDecoration: 'none',
    fontSize: '13px',
    transition: 'color 0.15s, background 0.15s'
  },
  activeLink: {
    color: '#fff',
    background: '#242424'
  },
  badge: {
    marginLeft: 'auto',
    background: '#7c3aed',
    color: '#fff',
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '999px'
  }
};

export default function Sidebar() {
  const activeJobIds = useAppStore(s => s.activeJobIds);
  const activeCount = activeJobIds.size;

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>AI Video Gen</div>
      <nav style={styles.nav}>
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {})
            })}
          >
            <span>{icon}</span>
            <span>{label}</span>
            {to === '/gallery' && activeCount > 0 && (
              <span style={styles.badge}>{activeCount}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
