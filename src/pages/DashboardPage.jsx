import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';
import DashboardClassic from '../components/dashboard/DashboardClassic.jsx';
import DashboardOneNumber from '../components/dashboard/DashboardOneNumber.jsx';
import DashboardTimeline from '../components/dashboard/DashboardTimeline.jsx';

const VARIANTS = {
  '1a': DashboardClassic,
  '1b': DashboardOneNumber,
  '1c': DashboardTimeline,
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { status, error, profile, yearData, calc, scenario, setScenario, reload } = useAppData();

  if (status === 'loading' || !calc) return <LoadingState message="מחשב את התמונה השנתית…" />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const hasData = (yearData.months || []).some((m) => (m.income || []).length > 0);
  if (!hasData) {
    return (
      <EmptyState
        title="בואו נתחיל"
        body="הזינו את ההכנסה הראשונה שקיבלתם החודש, ומיד נראה לכם כמה כדאי להפריש."
        action={<Button onClick={() => navigate('/entry')}>הזנת הכנסה ראשונה</Button>}
      />
    );
  }

  const variant = profile.ui?.dashboardVariant || '1a';
  const Dashboard = VARIANTS[variant] || DashboardClassic;

  return (
    <div style={{ animation: 'fadeIn .25s ease' }}>
      <Dashboard
        profile={profile}
        calc={calc}
        yearData={yearData}
        scenario={scenario}
        onScenarioChange={setScenario}
        onExplain={() => navigate('/explain')}
      />
    </div>
  );
}
