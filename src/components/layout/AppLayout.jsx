import { Outlet, useLocation, Navigate } from 'react-router-dom';
import TabBar from '../ui/TabBar.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';

/**
 * App layout: a phone-width column with a scrolling body and the bottom tab bar.
 * The tab bar switches to its dark theme on the one-number dashboard (1b),
 * matching the approved design.
 */
export default function AppLayout() {
  const location = useLocation();
  const { profile, status } = useAppData();

  // First run / not-yet-onboarded: send the user to onboarding to enter their
  // own details before showing any screen (except onboarding itself).
  const onOnboarding = location.pathname.startsWith('/onboarding');
  if (status === 'ready' && profile && !profile.onboardingComplete && !onOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  const variant = profile?.ui?.dashboardVariant || '1a';
  const onDashboard = location.pathname === '/dashboard';
  const darkTab = onDashboard && variant === '1b';
  const bg = darkTab ? '#14312a' : '#f4f2ee';

  // Full-screen routes (onboarding) hide the tab bar.
  const chromeless = onOnboarding;

  return (
    <div className="app-shell">
      <div className="app-viewport" style={{ background: bg }}>
        <main style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <Outlet />
        </main>
        {!chromeless && <TabBar onDark={darkTab} />}
      </div>
    </div>
  );
}
