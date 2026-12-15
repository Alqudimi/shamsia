import { useLocation, NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/', label: 'الرئيسية', icon: '☀️' },
  { to: '/size', label: 'الحاسبة', icon: '🧮' },
  { to: '/reports', label: 'التقارير', icon: '📋' },
  { to: '/about', label: 'عن شمسية', icon: 'ℹ️' },
];

/** شريط التنقل السفلي — تصميم جوال أولًا بأربعة أقسام فقط. */
export function BottomNav(): JSX.Element {
  const location = useLocation();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-night-950/95 backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-4">
        {ITEMS.map((item) => {
          const active = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${
                active ? 'text-sun-400' : 'text-slate-400'
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
