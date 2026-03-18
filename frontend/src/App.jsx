import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import DashboardPage        from './features/dashboard/DashboardPage';
import NewPresentationPage  from './features/presentations/NewPresentationPage';
import EditorPage           from './features/editor/EditorPage';
import AppLayout            from './components/AppLayout';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout><DashboardPage /></AppLayout>} />
        <Route path="/presentations/new" element={<AppLayout><NewPresentationPage /></AppLayout>} />
        <Route path="/editor/:generationId" element={<AppLayout><EditorPage /></AppLayout>} />
        <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
