import React from 'react';
import { NavLink } from 'react-router-dom';
import { useUi } from '@/contexts/UiContext';
import { cn } from '@/lib/utils';
import { Home, Dices, Gift, Trophy, User } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/promotions', label: 'Promos', icon: Gift },
  { to: '/casino', label: 'Casino', icon: Dices, center: true },
  { to: '/rewards', label: 'Rewards', icon: Trophy },
  { to: '/profile', label: 'Profile', icon: User },
];

export const MobileNav: React.FC = () => {
  const { openCashier } = useUi();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#07080d]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Mobile">
      <div className="flex items-end justify-around px-2 py-2">
        {items.map((item) =>
          item.center ? (
            <NavLink
              key={item.to}
              to={item.to}
              onDoubleClick={() => openCashier()}
              className="-mt-6 flex flex-col items-center"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] shadow-[0_12px_30px_-8px_rgba(139,92,246,0.9)]">
                <item.icon className="h-6 w-6 text-white" />
              </span>
              <span className="mt-1 text-[10px] font-medium text-slate-300">{item.label}</span>
            </NavLink>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn('flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium transition',
                  isActive ? 'text-[#14f1d9]' : 'text-slate-500 hover:text-slate-300')
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ),
        )}
      </div>
    </nav>
  );
};

export default MobileNav;
