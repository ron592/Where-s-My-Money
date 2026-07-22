import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <EmptyState
      icon="🧭"
      title="הדף לא נמצא"
      body="הקישור שביקשתם אינו קיים."
      action={<Button onClick={() => navigate('/dashboard')}>חזרה ללוח המחוונים</Button>}
    />
  );
}
