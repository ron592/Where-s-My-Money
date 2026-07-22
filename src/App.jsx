import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TimelinePage from './pages/TimelinePage.jsx';
import WhatIfPage from './pages/WhatIfPage.jsx';
import ReservePage from './pages/ReservePage.jsx';
import ExplainPage from './pages/ExplainPage.jsx';
import EntryPage from './pages/EntryPage.jsx';
import MonthDetailPage from './pages/MonthDetailPage.jsx';
import CalculatorPage from './pages/CalculatorPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/** Central route map. All screens are reachable and cross-linked. */
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/whatif" element={<WhatIfPage />} />
        <Route path="/reserve" element={<ReservePage />} />
        <Route path="/explain" element={<ExplainPage />} />
        <Route path="/entry" element={<EntryPage />} />
        <Route path="/month/:index" element={<MonthDetailPage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
