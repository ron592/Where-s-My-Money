import { NavLink, useNavigate } from 'react-router-dom';
import { tokens } from '../../styles/tokens.js';
import { IconHome, IconTimeline, IconMedal, IconSettings, IconPlus } from './icons.jsx';

/** Bottom tab bar (RTL) with a central prominent "add" action (section 24). */
export default function TabBar({ onDark = false }) {
  const navigate = useNavigate();
  const items = [
    { to: '/dashboard', label: 'בית', Icon: IconHome },
    { to: '/timeline', label: 'ציר זמן', Icon: IconTimeline },
    null, // slot for the central plus
    { to: '/reserve', label: 'מילואים', Icon: IconMedal },
    { to: '/settings', label: 'הגדרות', Icon: IconSettings },
  ];

  const activeColor = onDark ? '#fff' : tokens.color.brand;
  const idleColor = onDark ? '#6f8a7f' : tokens.color.faint;

  return (
    <nav
      style={{
        flex: 'none',
        height: 78,
        borderTop: `1px solid ${onDark ? 'rgba(255,255,255,.08)' : tokens.color.hairlineStrong}`,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-around',
        padding: '9px 14px 0',
        paddingBottom: 'max(0px, env(safe-area-inset-bottom))',
        background: onDark ? '#0f2620' : '#fff',
      }}
    >
      {items.map((item, i) =>
        item ? (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              flex: 1,
              font: `600 10px ${tokens.font.family}`,
              color: isActive ? activeColor : idleColor,
            })}
          >
            {({ isActive }) => (
              <>
                <item.Icon width={23} height={23} />
                {item.label}
              </>
            )}
          </NavLink>
        ) : (
          <div key="plus" style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <button
              aria-label="הזן הכנסה או הוצאה"
              onClick={() => navigate('/entry')}
              style={{
                width: 52,
                height: 52,
                borderRadius: 17,
                border: 'none',
                background: onDark ? '#fff' : tokens.color.brand,
                color: onDark ? tokens.color.brand : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -16,
                boxShadow: tokens.shadow.plus,
              }}
            >
              <IconPlus width={22} height={22} />
            </button>
          </div>
        ),
      )}
    </nav>
  );
}
