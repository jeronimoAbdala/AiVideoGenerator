import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import DashboardPage        from './features/dashboard/DashboardPage';
import NewPresentationPage  from './features/presentations/NewPresentationPage';
import EditorPage           from './features/editor/EditorPage';
import AppLayout            from './components/AppLayout';
import Settings             from './pages/Settings';
import LoginPage            from './features/auth/LoginPage';
import UsersPage            from './features/users/UsersPage';
import useAuthStore         from './core/auth/authStore';

function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token);
  return token ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const user = useAuthStore(s => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><AppLayout><DashboardPage /></AppLayout></RequireAuth>} />
        <Route path="/presentations/new" element={<RequireAuth><AppLayout><NewPresentationPage /></AppLayout></RequireAuth>} />
        <Route path="/editor/:generationId" element={<RequireAuth><AppLayout><EditorPage /></AppLayout></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><AppLayout><Settings /></AppLayout></RequireAuth>} />
        <Route path="/users" element={<RequireAdmin><AppLayout><UsersPage /></AppLayout></RequireAdmin>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
